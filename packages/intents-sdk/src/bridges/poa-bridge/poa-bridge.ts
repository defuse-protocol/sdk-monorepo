import {
	assert,
	type ILogger,
	type EnvConfig,
	poaBridge,
	xrpl,
	stellar,
	RpcRequestError,
	utils,
} from "@defuse-protocol/internal-utils";
import TTLCache from "@isaacs/ttlcache";
import {
	DestinationAddressMatchesTokenAddressError,
	InvalidDestinationAddressForWithdrawalError,
	MinWithdrawalAmountError,
	TrustlineNotFoundError,
	UnsupportedAssetIdError,
	UnsupportedDestinationMemoError,
} from "../../classes/errors";
import {
	StellarTrustlineNotAuthorizedError,
	XrplDepositAuthEnabledError,
	XrplDestinationTagRequiredError,
} from "./errors";
import { BridgeNameEnum } from "../../constants/bridge-name-enum";
import { RouteEnum } from "../../constants/route-enum";
import type { IntentPrimitive } from "../../intents/shared-types";
import type {
	Bridge,
	FeeEstimation,
	NearTxInfo,
	ParsedAssetInfo,
	RouteConfig,
	WithdrawalIdentifier,
	WithdrawalParams,
	WithdrawalStatus,
} from "../../shared-types";
import { getUnderlyingFee } from "../../lib/estimate-fee";
import {
	contractIdToCaip2,
	createWithdrawIntentPrimitive,
	parseStellarAsset,
	toPoaNetwork,
} from "./poa-bridge-utils";
import { Chains, type Chain } from "../../lib/caip2";
import { parseDefuseAssetId } from "../../lib/parse-defuse-asset-id";
import { validateAddress } from "../../lib/validateAddress";
import { POA_TOKENS_MIGRATED_TO_OMNI_BRIDGE } from "../../constants/poa-tokens-migrated-to-omni-bridge";
import { compareAddresses } from "../../lib/compareAddresses";

export class PoaBridge implements Bridge {
	readonly route = RouteEnum.PoaBridge;
	protected envConfig: EnvConfig;
	protected xrplRpcUrls: string[];
	protected stellarHorizonRpcUrls: string[];

	// TTL cache for supported tokens with 30-second TTL
	private supportedTokensCache = new TTLCache<
		string,
		Awaited<ReturnType<typeof poaBridge.httpClient.getSupportedTokens>>
	>({ ttl: 30 * 1000 });

	constructor({
		envConfig,
		xrplRpcUrls,
		stellarHorizonRpcUrls,
	}: {
		envConfig: EnvConfig;
		xrplRpcUrls: string[];
		stellarHorizonRpcUrls: string[];
	}) {
		this.envConfig = envConfig;
		this.xrplRpcUrls = xrplRpcUrls;
		this.stellarHorizonRpcUrls = stellarHorizonRpcUrls;
	}

	private getPoaBridgeBaseURL(): string {
		if (!this.envConfig.poaBridgeBaseURL) {
			throw new Error(
				"POA Bridge is not available in this environment: poaBridgeBaseURL is not configured",
			);
		}
		return this.envConfig.poaBridgeBaseURL;
	}

	private is(routeConfig: RouteConfig) {
		return routeConfig.route === RouteEnum.PoaBridge;
	}

	async supports(
		params: Pick<WithdrawalParams, "assetId" | "routeConfig">,
	): Promise<boolean> {
		if (params.routeConfig != null && !this.is(params.routeConfig)) {
			return false;
		}

		const assetInfo = this.parseAssetId(params.assetId);
		const isValid = assetInfo != null;

		if (!isValid && params.routeConfig != null) {
			throw new UnsupportedAssetIdError(
				params.assetId,
				"`assetId` does not match `routeConfig`.",
			);
		}

		if (
			assetInfo != null &&
			POA_TOKENS_MIGRATED_TO_OMNI_BRIDGE[assetInfo.contractId] !== undefined
		) {
			return false;
		}

		return isValid;
	}

	parseAssetId(assetId: string): ParsedAssetInfo | null {
		if (!this.envConfig.poaTokenFactoryContractID) {
			return null;
		}

		const parsed = parseDefuseAssetId(assetId);
		const contractIdSatisfies = parsed.contractId.endsWith(
			`.${this.envConfig.poaTokenFactoryContractID}`,
		);

		if (!contractIdSatisfies) {
			return null;
		}

		if (POA_TOKENS_MIGRATED_TO_OMNI_BRIDGE[parsed.contractId] !== undefined) {
			return null;
		}
		let blockchain: Chain;
		try {
			blockchain = contractIdToCaip2(parsed.contractId);
		} catch {
			throw new UnsupportedAssetIdError(
				assetId,
				"Asset belongs to unknown blockchain.",
			);
		}

		return Object.assign(parsed, {
			blockchain,
			bridgeName: BridgeNameEnum.Poa,
			address: "", // todo: derive address (or native)
		});
	}

	createWithdrawalIntents(args: {
		withdrawalParams: WithdrawalParams;
		feeEstimation: FeeEstimation;
	}): Promise<IntentPrimitive[]> {
		const relayerFee = getUnderlyingFee(
			args.feeEstimation,
			RouteEnum.PoaBridge,
			"relayerFee",
		);
		assert(
			relayerFee >= 0n,
			`Invalid POA bridge relayer fee: expected >= 0, got ${relayerFee}`,
		);

		const intent = createWithdrawIntentPrimitive({
			...args.withdrawalParams,
			amount: args.withdrawalParams.amount + relayerFee,
			destinationMemo: args.withdrawalParams.destinationMemo,
		});
		return Promise.resolve([intent]);
	}

	/**
	 * Validates minimum withdrawal amount for POA bridge tokens.
	 * Checks the bridge's supported tokens API to ensure the withdrawal amount
	 * meets the minimum required amount for the specific token and blockchain.
	 * @throws {MinWithdrawalAmountError} If the amount is below the minimum required
	 * @throws {StellarAccountNotFundedError} If the Stellar destination account is not funded yet.
	 * Only raised for non-native assets: a native XLM withdrawal funds the account itself.
	 * @throws {TrustlineNotFoundError} If the Stellar destination address lacks the required trustline
	 * @throws {StellarTrustlineNotAuthorizedError} If the Stellar trustline is not authorized by the asset issuer
	 */
	async validateWithdrawal(args: {
		assetId: string;
		amount: bigint;
		destinationAddress: string;
		logger?: ILogger;
		skipMinAmountValidation?: boolean;
		destinationMemo?: string;
	}): Promise<void> {
		const assetInfo = this.parseAssetId(args.assetId);
		assert(assetInfo != null, "Asset is not supported");

		if (
			validateAddress(args.destinationAddress, assetInfo.blockchain) === false
		) {
			throw new InvalidDestinationAddressForWithdrawalError(
				args.destinationAddress,
				assetInfo.blockchain,
			);
		}

		// Validate that `destinationMemo` is not accidentally used with Stellar or TON
		if (
			(assetInfo.blockchain === Chains.Stellar ||
				assetInfo.blockchain === Chains.TON) &&
			args.destinationMemo != null &&
			args.destinationMemo !== ""
		) {
			throw new UnsupportedDestinationMemoError(
				assetInfo.blockchain,
				args.assetId,
			);
		}

		// Use cached getSupportedTokens to avoid frequent API calls
		const { tokens } = await this.getCachedSupportedTokens(
			[toPoaNetwork(assetInfo.blockchain)],
			args.logger,
		);

		const tokenInfo = tokens.find(
			(token) => token.intents_token_id === args.assetId,
		);

		if (tokenInfo == null) {
			throw new UnsupportedAssetIdError(
				args.assetId,
				"`assetId` is not supported in PoA bridge.",
			);
		}

		const notBaseToken = tokenInfo.origin_chain_address !== "native";
		// You cant send to token address on Stellar
		// because it has format like USDC:ISSUER
		// so just check against an issuer
		if (
			notBaseToken &&
			compareAddresses(
				assetInfo.blockchain === Chains.Stellar
					? parseStellarAsset(tokenInfo.origin_chain_address).issuer
					: tokenInfo.origin_chain_address,
				args.destinationAddress,
				assetInfo.blockchain,
			)
		) {
			throw new DestinationAddressMatchesTokenAddressError(
				tokenInfo.origin_chain_address,
				args.assetId,
			);
		}

		if (!args.skipMinAmountValidation) {
			// A token configured with min_withdrawal_amount = 0 must still reject a zero amount.
			const configuredMin = BigInt(tokenInfo.min_withdrawal_amount);
			const minWithdrawalAmount = configuredMin > 0n ? configuredMin : 1n;
			if (args.amount < minWithdrawalAmount) {
				throw new MinWithdrawalAmountError(
					minWithdrawalAmount,
					args.amount,
					args.assetId,
				);
			}
		}

		if (assetInfo.blockchain === Chains.XRPL) {
			const xrplRpcUrl = this.xrplRpcUrls[0];
			assert(xrplRpcUrl, "No XRPL RPC URL configured");
			const xrplConfig = { baseURL: xrplRpcUrl, logger: args.logger };
			const isXrp = assetInfo.contractId === "xrp.omft.near";
			try {
				const accountInfo = await xrpl.httpClient.getAccountInfo(
					args.destinationAddress,
					xrplConfig,
				);
				const requireDestinationTag =
					accountInfo.account_flags.requireDestinationTag;
				if (requireDestinationTag && !args.destinationMemo)
					throw new XrplDestinationTagRequiredError(args.destinationAddress);

				const depositAuthEnabled = accountInfo.account_flags.depositAuth;

				if (depositAuthEnabled)
					throw new XrplDepositAuthEnabledError(args.destinationAddress);
			} catch (error) {
				// do not throw error for a XRP withdrawal to a non funded account
				if (
					!(isXrp && error instanceof xrpl.httpClient.XrplAccountNotFundedError)
				)
					throw error;
			}
		}

		if (assetInfo.blockchain === Chains.Stellar && notBaseToken) {
			const horizonRpcUrl = this.stellarHorizonRpcUrls[0];
			assert(horizonRpcUrl, "No Stellar Horizon RPC URL configured");
			const stellarAsset = parseStellarAsset(tokenInfo.origin_chain_address);
			const account = await stellar.httpClient.getAccount(
				args.destinationAddress,
				{ baseURL: horizonRpcUrl, logger: args.logger },
			);
			const trustline = account.balances.find(
				(balance) =>
					balance.asset_code === stellarAsset.code &&
					balance.asset_issuer === stellarAsset.issuer,
			);

			if (trustline == null) {
				throw new TrustlineNotFoundError(
					args.destinationAddress,
					args.assetId,
					assetInfo.blockchain,
					tokenInfo.origin_chain_address,
				);
			}

			if (trustline.is_authorized === false) {
				throw new StellarTrustlineNotAuthorizedError(
					args.destinationAddress,
					args.assetId,
				);
			}
		}
	}

	async estimateWithdrawalFee(args: {
		withdrawalParams: Pick<WithdrawalParams, "assetId" | "destinationAddress">;
		logger?: ILogger;
	}): Promise<FeeEstimation> {
		const assetInfo = this.parseAssetId(args.withdrawalParams.assetId);
		assert(assetInfo != null, "Asset is not supported");

		const estimation = await poaBridge.httpClient.getWithdrawalEstimate(
			{
				token: utils.getTokenAccountId(args.withdrawalParams.assetId),
				address: args.withdrawalParams.destinationAddress,
				chain: toPoaNetwork(assetInfo.blockchain),
			},
			{
				baseURL: this.getPoaBridgeBaseURL(),
				logger: args.logger,
			},
		);
		const relayerFee = BigInt(estimation.withdrawalFee);
		assert(
			relayerFee >= 0n,
			`Invalid POA bridge relayer fee: expected >= 0, got ${relayerFee}`,
		);
		return {
			amount: relayerFee,
			quote: null,
			underlyingFees: {
				[RouteEnum.PoaBridge]: {
					relayerFee,
				},
			},
		};
	}

	createWithdrawalIdentifier(args: {
		withdrawalParams: WithdrawalParams;
		index: number;
		tx: NearTxInfo;
	}): WithdrawalIdentifier {
		const assetInfo = this.parseAssetId(args.withdrawalParams.assetId);
		assert(assetInfo != null, "Asset is not supported");

		const landingChain = assetInfo.blockchain;

		return {
			landingChain,
			index: args.index,
			withdrawalParams: args.withdrawalParams,
			tx: args.tx,
		};
	}

	async describeWithdrawal(
		args: WithdrawalIdentifier & { logger?: ILogger },
	): Promise<WithdrawalStatus> {
		const response = await this.getWithdrawalStatusWithRetry(args);

		// Response list is unsorted, so we match by assetId instead of index
		const withdrawal = findMatchingWithdrawal(
			response.withdrawals,
			args.withdrawalParams.assetId,
		);

		if (withdrawal == null) {
			return { status: "pending" };
		}

		if (withdrawal.status === "PENDING") {
			return { status: "pending" };
		}

		if (withdrawal.status === "COMPLETED") {
			return {
				status: "completed",
				txHash: withdrawal.data.transfer_tx_hash,
			};
		}

		return {
			status: "failed",
			reason: withdrawal.status,
		};
	}

	private async getWithdrawalStatusWithRetry(
		args: WithdrawalIdentifier & { logger?: ILogger },
	): Promise<WithdrawalStatusResponse> {
		const startTime = Date.now();

		while (true) {
			try {
				return await poaBridge.httpClient.getWithdrawalStatus(
					{ withdrawal_hash: args.tx.hash },
					{
						baseURL: this.getPoaBridgeBaseURL(),
						logger: args.logger,
					},
				);
			} catch (err: unknown) {
				if (!isWithdrawalNotFoundError(err)) {
					throw err;
				}

				if (Date.now() - startTime >= NOT_FOUND_RETRY_TIMEOUT_MS) {
					return { withdrawals: [] };
				}

				args.logger?.warn("Withdrawal not indexed yet, retrying...");
				await sleep(NOT_FOUND_RETRY_INTERVAL_MS);
			}
		}
	}

	/**
	 * Gets supported tokens with caching to avoid frequent API calls.
	 * Cache expires after 30 seconds using TTL cache.
	 */
	private async getCachedSupportedTokens(
		chains: string[],
		logger?: ILogger,
	): Promise<
		Awaited<ReturnType<typeof poaBridge.httpClient.getSupportedTokens>>
	> {
		const cacheKey = chains.sort().join(",");

		const cached = this.supportedTokensCache.get(cacheKey);
		if (cached != null) {
			return cached;
		}

		const data = await poaBridge.httpClient.getSupportedTokens(
			{ chains },
			{
				baseURL: this.getPoaBridgeBaseURL(),
				logger,
			},
		);

		this.supportedTokensCache.set(cacheKey, data);

		return data;
	}
}

type WithdrawalStatusResponse = Awaited<
	ReturnType<typeof poaBridge.httpClient.getWithdrawalStatus>
>;

/**
 * Finds a withdrawal matching the given assetId.
 *
 * NOTE: Currently only matches by assetId. This means multiple withdrawals
 * of the same token in a single transaction are not supported.
 * POA API doesn't currently support this case either. When support is added,
 * matching could be done by sorting both API results and withdrawal params by
 * amount (fees are equal for same token, so relative ordering is preserved).
 */
function findMatchingWithdrawal(
	withdrawals: WithdrawalStatusResponse["withdrawals"],
	assetId: string,
): WithdrawalStatusResponse["withdrawals"][number] | undefined {
	// POA bridge only supports NEP-141 tokens. The API returns `near_token_id`
	// (e.g., "zec.omft.near") which we prefix with "nep141:" to match assetId format.
	// Note: `defuse_asset_identifier` cannot be used as it contains chain-native
	// format (e.g., "zec:mainnet:native") which differs from the assetId format.
	return withdrawals.find((w) => `nep141:${w.data.near_token_id}` === assetId);
}

const NOT_FOUND_RETRY_TIMEOUT_MS = 3 * 1000; // 3 seconds
const NOT_FOUND_RETRY_INTERVAL_MS = 1000; // 1 second
const RPC_ERR_MSG_WITHDRAWALS_NOT_FOUND = "Withdrawals not found";

function isWithdrawalNotFoundError(err: unknown): boolean {
	return (
		err instanceof RpcRequestError &&
		err.details === RPC_ERR_MSG_WITHDRAWALS_NOT_FOUND
	);
}

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}
