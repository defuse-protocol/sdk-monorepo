# @defuse-protocol/intents-sdk

## 0.99.0

### Minor Changes

- 2d25af2: Support NU8 for Zcash

## 0.98.0

### Minor Changes

- 56304c9: - **Stellar:** **BREAKING:** rename `StellarAccountNotFoundError` to `StellarAccountNotFundedError` to match `XrplAccountNotFundedError`. The error `name` and message changed too (`"StellarAccountNotFundedError"`, `"Stellar account is not funded."`). Update `instanceof` checks, imports and any `error.name` comparisons to the new name.

### Patch Changes

- Updated dependencies [56304c9]
  - @defuse-protocol/internal-utils@0.47.0

## 0.97.0

### Minor Changes

- cf17a2e: Add Stellar and TON support via PoA
  - **TON:** raw addresses (`0:<hex>`) are no longer accepted, because PoA uses `:` as a delimiter and they break withdrawals. Use the friendly format (`EQ…` / `UQ…`) instead.
  - **Stellar:** address validation now decodes the address and verifies its checksum.
  - **Stellar:** withdrawing a non-native asset to an account that isn't funded yet throws `StellarAccountNotFoundError`, which is now exported so it can be caught. Native XLM withdrawals skip the check, since they fund the account themselves.

### Patch Changes

- Updated dependencies [cf17a2e]
  - @defuse-protocol/internal-utils@0.46.0

## 0.96.0

### Minor Changes

- 16d490c: Support Quantus on hypercore via omni bridge

## 0.95.0

### Minor Changes

- bab981f: Add Optimism, Monad, XLayer, and Scroll support via PoA.

### Patch Changes

- Updated dependencies [bab981f]
  - @defuse-protocol/internal-utils@0.45.0

## 0.94.0

### Minor Changes

- ff32de2: Support omni withdrawals via Avalanche

## 0.93.0

### Minor Changes

- 28de6a0: Pearl (PRL) PoA Support

### Patch Changes

- Updated dependencies [28de6a0]
  - @defuse-protocol/internal-utils@0.44.0

## 0.92.0

### Minor Changes

- 3e7a500: Adjust Miden validate address to accept only bech32

## 0.91.0

### Minor Changes

- 15956e3: Support Miden in PoA

### Patch Changes

- Updated dependencies [15956e3]
  - @defuse-protocol/internal-utils@0.43.0

## 0.90.0

### Minor Changes

- d4263ef: Reworked prefunded withdrawal fees configuration. When fees are prefunded, the account already holds the fee asset (e.g. NEAR, or the destination chain's native token for HOT Bridge), so the SDK skips quoting withdrawal fees.
  - `bridgeConfigs` now supports `RouteEnum.HotBridge`, `RouteEnum.OmniBridge`, `RouteEnum.NearWithdrawal` and `RouteEnum.VirtualChain`.
  - Added `bridgeConfigs[route].feesPrefunded` — prefunds fees for all tokens on the route, overriding `prefundedFeesTokens`.

  **BREAKING CHANGES:** Renamed `bridgeConfigs[route].prefundedNativeFeeTokens` to `bridgeConfigs[route].prefundedFeesTokens`.

## 0.89.0

### Minor Changes

- 28f7e5b: Support prefunded tokens for Near Withdrawal via Bridge Config, also change Quantus PoA network reference.
  - Added `bridgeConfigs[RouteEnum.NearWithdrawal].prefundedNativeFeeTokens` — asset IDs whose withdrawal storage deposit fee is prefunded.
  - Changed Quantus PoA network reference from `quantus:mainnet` to `qtc:mainnet`. CAIP-2 identifier (`Chains.Qtc`) remains `quantus:mainnet`.

### Patch Changes

- Updated dependencies [28f7e5b]
  - @defuse-protocol/internal-utils@0.42.0

## 0.88.1

### Patch Changes

- e00418b: Delimit DirectBridge storage-deposit cache key so distinct (contract, account) pairs can't collide.

## 0.88.0

### Minor Changes

- f354fb5: HyperCore withdrawals support via Omni Bridge

## 0.87.0

### Minor Changes

- 68cc672: Add support for Arc chain (arc-prefixed tokens, chain id 5042)

### Patch Changes

- Updated dependencies [68cc672]
  - @defuse-protocol/internal-utils@0.41.0

## 0.86.0

### Minor Changes

- 35f3663: Quantus PoA Support

### Patch Changes

- Updated dependencies [35f3663]
  - @defuse-protocol/internal-utils@0.40.0

## 0.85.1

### Patch Changes

- 073495f: Improve zcash transparent address validation

## 0.85.0

### Minor Changes

- 341898a: Rename robinhood to hood to match deployed token prefix

### Patch Changes

- Updated dependencies [341898a]
  - @defuse-protocol/internal-utils@0.39.0

## 0.84.0

### Minor Changes

- 15a22e9: Add support for Robinhood chain via PoA bridge

### Patch Changes

- Updated dependencies [15a22e9]
  - @defuse-protocol/internal-utils@0.38.0

## 0.83.0

### Minor Changes

- f7702ac: Adds Zcash withdrawal support for Omni Bridge and removes from PoA bridge.

## 0.82.0

### Minor Changes

- 2a310c8: Add the entry point `@defuse-protocol/intents-sdk/omni-bridge` with
  `deriveOmniWithdrawIntentParams`, which computes the values of an Omni withdrawal without
  building the intents, plus `caip2ToChainKind` and `isUtxoChain` to build its chain argument.

## 0.81.0

### Minor Changes

- 2073fd5: Add ADI support to PoA Bridge while retaining native ADI support through HOT Bridge.

### Patch Changes

- Updated dependencies [2073fd5]
  - @defuse-protocol/internal-utils@0.37.0

## 0.80.0

### Minor Changes

- de15302: Remove Solana from PoA bridge
  Remove Aptos from PoA bridge
  Remove Starknet from PoA bridge
  Remove feature `routeMigratedPoaTokensThroughOmniBridge` and force-route all Omni migrated PoA tokens
  to Omni
  Rename `POA_TOKENS_ROUTABLE_THROUGH_OMNI_BRIDGE` to `POA_TOKENS_MIGRATED_TO_OMNI_BRIDGE`

## 0.79.0

### Minor Changes

- 92fef08: Block sending funds to EVM burner addresses and SVM system program address
- eb4dde0: Min amount validation for SOL withdrawals to Solana
- 8975fe8: Block withdrawals to token addresses

### Patch Changes

- Updated dependencies [8975fe8]
  - @defuse-protocol/internal-utils@0.36.0

## 0.78.1

### Patch Changes

- dbc0e19: Fix hyper evm related utilities function via update of omni bridge packages

## 0.78.0

### Minor Changes

- a206ff2: Support withdrawals to HyperEvm via Omni Bridge

## 0.77.0

### Minor Changes

- db3c90e: Allow all types of solana addresses and remove `@solana/web3.js`

## 0.76.0

### Minor Changes

- ac747c9: Support Omni withdrawals to Aptos
  Document `aptos-fa` namespace for Aptos Fungible Asset (AIP-21) tokens, alongside the existing `aptos-coin` legacy Coin<T> namespace

## 0.75.0

### Minor Changes

- f70c142: Add external_id (crypto.randomUUID()) field to avoid identical Omni bridge withdrawals being stuck

## 0.74.1

### Patch Changes

- da83616: Update omni sdk dependecy so new api version is used in describe withdrawal method in omni bridge

## 0.74.0

### Minor Changes

- dff53e3: Support omni withdrawals via Polygon

## 0.73.0

### Minor Changes

- 3fcb03d: Support prefunded tokens for Omni Bridge via Bridge Config, also delete zero token fee configuration for PoA Bridge.
  - Added `bridgeConfigs[RouteEnum.OmniBridge].prefundedNativeFeeTokens` — asset IDs whose withdrawal native fee is prefunded.
  - Removed `bridgeConfigs[RouteEnum.PoaBridge].zeroFeeTokens` — the PoA Bridge zero-fee token configuration is no longer supported.

- 33ca1a2: Allow config passing for PoA bridge to allowlist zero fee tokens

## 0.72.0

### Minor Changes

- 474169b: Export the `QuoteOptions` type from the package entry point

### Patch Changes

- 9c51003: Restore `PoaBridgeNetworkReference.FOGO` (`fogo:mainnet`) for Omni bridge integration.
- Updated dependencies [9c51003]
  - @defuse-protocol/internal-utils@0.35.2

## 0.71.0

### Minor Changes

- 6d2a8cd: Remove kVault token from omni fee subsidized

## 0.70.0

### Minor Changes

- 11d0ed6: Add more poa omni routable tokens

### Patch Changes

- e9a2271: Use bridge-indexer as the source of truth for TON HOT withdrawal destination transaction hashes.

## 0.69.1

### Patch Changes

- Updated dependencies [371f4b3]
  - @defuse-protocol/internal-utils@0.35.1

## 0.69.0

### Minor Changes

- 57df8be: Make `sol-0xa69aa1bcb03a369e338156a8718ad60271145803.omdep.near` (kVault gtSOL Balanced (kV-gtSOLb)) token is free to bridge.

## 0.68.1

### Patch Changes

- 0a0d651: Fix require destination tag check for xrp withdrawals via PoA

## 0.68.0

### Minor Changes

- 3b25ae5: Add support for Plasma to PoA bridge

### Patch Changes

- Updated dependencies [3b25ae5]
  - @defuse-protocol/internal-utils@0.35.0

## 0.67.2

### Patch Changes

- Updated dependencies [a6f918c]
  - @defuse-protocol/internal-utils@0.34.1

## 0.67.1

### Patch Changes

- d58e02c: Use bridge indexer for getting destination hash for stellar withdrawals via hot bridge

## 0.67.0

### Minor Changes

- a7c4fd9: Add Fogo support via omni and remove it from PoA

### Patch Changes

- Updated dependencies [a7c4fd9]
  - @defuse-protocol/internal-utils@0.34.0

## 0.66.1

### Patch Changes

- 5de36f2: (no changes)

## 0.66.0

### Minor Changes

- 8ef16f0: Split relay publish failures into confirmed rejections and unknown-result errors. `publishIntents` now uses `RelayPublishRejectedError` for relay `status: "FAILED"` responses and `RelayPublishResultUnknownError` when a usable publish response cannot be confirmed, while keeping `RelayPublishError` as the shared base class.

  **BREAKING CHANGES:** `RelayPublishError` is now an abstract base class, `code` only exists on `RelayPublishRejectedError`, and `NETWORK_ERROR` is no longer part of the publish rejection code set. Handle `RelayPublishResultUnknownError` for in-doubt publish results.

### Patch Changes

- Updated dependencies [8ef16f0]
  - @defuse-protocol/internal-utils@0.33.0

## 0.65.0

### Minor Changes

- 9e88214: Add HyperCore to caip2 chains

## 0.64.1

### Patch Changes

- a35bba4: Fix TON intent hashes and HOT bridge withdrawals for valid address forms the contract accepts but the SDK was rejecting

## 0.64.0

### Minor Changes

- abf930b: Add Movement mainnet network support for SDK chain constants, address validation, and POA Bridge network mappings.

### Patch Changes

- Updated dependencies [abf930b]
  - @defuse-protocol/internal-utils@0.32.0

## 0.63.2

### Patch Changes

- 34b5e03: Fix starknet withdrawals via omni bridge

## 0.63.1

### Patch Changes

- 39df660: Point CJS consumers at `.d.cts` type declarations via conditional `exports`. With `"type": "module"` set, every `.d.ts` file is interpreted as ESM-flavored types under `moduleResolution: node16`/`nodenext`/`bundler`, which can cause subtle interop mismatches (e.g. around default exports) for CJS consumers. tsdown already emits the `.d.cts` artifacts; this change wires them into the `exports` map so they actually get resolved.
- Updated dependencies [39df660]
  - @defuse-protocol/internal-utils@0.31.2
  - @defuse-protocol/contract-types@0.6.4

## 0.63.0

### Minor Changes

- 4fd76f4: Add starknet support for Omni Bridge

### Patch Changes

- 560c248: Improve ton address validation by adding checksum validation

## 0.62.2

### Patch Changes

- 95eca42: To lower case bech32 btc addresses , as contract accepts only lowercase bech32

## 0.62.1

### Patch Changes

- f10db35: Fix ADI high withdrawal fee (now 5x lower). Pr also reduces Scroll and Plasma fees by 5x. Solver fix for Plasma also adjusted.

## 0.62.0

### Minor Changes

- e66398e: Add Fogo support to the intents SDK: exposes the `Chains.Fogo` CAIP2 constant, validates Fogo addresses (Solana-format), and wires Fogo through the POA Bridge so withdrawals to native FOGO and SPL tokens (e.g. iFOGO) on Fogo are routed correctly.

## 0.61.0

### Minor Changes

- a7a8658: Add Abstract chain support

## 0.60.0

### Minor Changes

- 25a3768: Allows 0n amount for feeEstimation when feeInclusive is false (bypassed min amount validation)

## 0.59.1

### Patch Changes

- Updated dependencies [aabbd1a]
  - @defuse-protocol/contract-types@0.6.3
  - @defuse-protocol/internal-utils@0.31.1

## 0.59.0

### Minor Changes

- 24bd626: Make `lsd-usdt.rhealab.near` token free to bridge.

### Patch Changes

- 24bd626: Increase error tolerance during withdrawal status polling to 5 consecutive errors.

## 0.58.3

### Patch Changes

- Updated dependencies [bbff053]
  - @defuse-protocol/internal-utils@0.31.0

## 0.58.2

### Patch Changes

- 22d37b4: Fix wrong quote kind detection in get quote (EXACT_OUT quote treated as EXACT_IN)
- Updated dependencies [22d37b4]
  - @defuse-protocol/internal-utils@0.30.1

## 0.58.1

### Patch Changes

- a5c1b6b: Improve bitcoin address validation

## 0.58.0

### Minor Changes

- 6eb198d: Add more validation checks for XRP withdrawals

### Patch Changes

- Updated dependencies [6eb198d]
  - @defuse-protocol/internal-utils@0.30.0

## 0.57.0

### Minor Changes

- c5b7578: estimateWithdrawalFee executes validateWithdrawal after fee estimation

## 0.56.1

### Patch Changes

- fcc45e2: Log intentHash and nearTxHash in processWithdrawal for easier debugging

## 0.56.0

### Minor Changes

- 781fee2: Add dash network support

### Patch Changes

- Updated dependencies [781fee2]
  - @defuse-protocol/internal-utils@0.29.0

## 0.55.1

### Patch Changes

- Updated dependencies [6c0ae0f]
  - @defuse-protocol/internal-utils@0.28.4

## 0.55.0

### Minor Changes

- f95e2dd: Adds cache to omni storage balance request in validate withdrawals of omni bridge

### Patch Changes

- Updated dependencies [2f5eea8]
  - @defuse-protocol/internal-utils@0.28.3

## 0.54.0

### Minor Changes

- c6c9aa4: Adds optional hot bridge api to sdk config

## 0.53.3

### Patch Changes

- Updated dependencies [4520b4a]
  - @defuse-protocol/contract-types@0.6.2
  - @defuse-protocol/internal-utils@0.28.2

## 0.53.2

### Patch Changes

- a570209: Improve logging for hot bridge destination hash fetching

## 0.53.1

### Patch Changes

- Updated dependencies [be5c0fb]
  - @defuse-protocol/contract-types@0.6.1
  - @defuse-protocol/internal-utils@0.28.1

## 0.53.0

### Minor Changes

- feb1e30: Use bridge indexer for evm chain in sdk

### Patch Changes

- Updated dependencies [feb1e30]
  - @defuse-protocol/internal-utils@0.28.0

## 0.52.0

### Minor Changes

- d4e0311: add Aleo network support

### Patch Changes

- Updated dependencies [d4e0311]
  - @defuse-protocol/internal-utils@0.27.0

## 0.51.0

### Minor Changes

- 31c7736: Add `signRaw()` method to signers for signing arbitrary payloads (e.g. server-generated challenges)

## 0.50.0

### Minor Changes

- 92a4ba7: Update omni sdk to use latest version

## 0.49.0

### Minor Changes

- 8fb6d4b: Add nonce customization and static salt support for private blockchains.
  - `VersionedNonceBuilder.createTimestampedNonceBytes(startTime)` — embed start timestamp in nonce
  - `EnvConfig.contractSalt` — static salt (hex) for private blockchains
  - `IntentPayloadBuilder.setNonceRandomBytes(bytes)` — custom random bytes for nonce generation
  - **Breaking:** nonce deadline now equals intent deadline (removed 5s offset)

### Patch Changes

- 98c96ca: Remove unused binary/cell payload handling from TON Connect (only text payloads supported)
- Updated dependencies [98c96ca]
- Updated dependencies [8fb6d4b]
  - @defuse-protocol/contract-types@0.6.0
- Updated dependencies [8fb6d4b]
  - @defuse-protocol/internal-utils@0.26.0

## 0.48.0

### Minor Changes

- c9742de: Add `destinationMemo` support for internal transfers (intents route). The memo is now passed through to the transfer intent's `memo` field.
- 7aff108: Add support for authenticated RPC URLs.
  - URLs with embedded credentials (`http://user:pass@host:3030`) are now automatically parsed and converted to `Authorization: Basic` header
  - New `RpcEndpoint` type allows passing either plain URL strings or config objects with custom headers
  - New `extractRpcUrls()` and `normalizeRpcEndpoint()` utilities for RPC endpoint handling

### Patch Changes

- Updated dependencies [7aff108]
  - @defuse-protocol/internal-utils@0.25.0

## 0.47.0

### Minor Changes

- de39e32: Add dual-source polling for HOT withdrawals with API fallback when contract returns pending.

### Patch Changes

- 2663c94: Update default Near RPC list.
- Updated dependencies [2663c94]
  - @defuse-protocol/internal-utils@0.24.2

## 0.46.1

### Patch Changes

- Updated dependencies [fecef80]
  - @defuse-protocol/contract-types@0.5.0
  - @defuse-protocol/internal-utils@0.24.1

## 0.46.0

### Minor Changes

- 917e866: Add `sendSignedIntents()` method to send pre-signed `MultiPayload[]` directly to relay without creating/signing new intents
- 574fed3: feat: allow custom EnvConfig via SDK constructor

  SDK now accepts custom `EnvConfig` objects for private environments:

  ```typescript
  new IntentsSDK({
    env: {
      contractID: "intents.private-shard",
      solverRelayBaseURL: "https://private-relay.example.com",
      // ... other URLs
    },
    referral: "...",
  });
  ```

  Empty string in config means service unavailable (throws at use time).

### Patch Changes

- Updated dependencies [574fed3]
  - @defuse-protocol/internal-utils@0.24.0

## 0.45.4

### Patch Changes

- 47057d1: Hot fix plasma withdrawals via increasing gasFee

## 0.45.3

### Patch Changes

- 414bcbf: Upgrade build tooling (tsdown) from 0.15.5 to 0.19.0
- Updated dependencies [414bcbf]
  - @defuse-protocol/contract-types@0.4.4
  - @defuse-protocol/internal-utils@0.23.1

## 0.45.2

### Patch Changes

- dd5d36e: Add more details to 1.2x fallback failure warning including quote amounts and asset prices

## 0.45.1

### Patch Changes

- 0dc36b1: Increase withdrawal polling timeout to 3x p99 with extra 12 minutes for HOT bridge

## 0.45.0

### Minor Changes

- dd7b27d: Add support for Plasma and Scroll network to Hot bridge

### Patch Changes

- Updated dependencies [dd7b27d]
  - @defuse-protocol/internal-utils@0.23.0

## 0.44.0

### Minor Changes

- f6d10ea: Add `createWithdrawalCompletionPromises()` for granular control over batch withdrawals

  **New exports:**
  - `WithdrawalWatchError` - thrown when status polling fails (timeout or consecutive errors)
  - `WithdrawalFailedError` - thrown when the withdrawal fails on the destination chain

  **Breaking changes:**
  - Remove `retryOptions` parameter from `waitForWithdrawalCompletion()` and `processWithdrawal()`. Waiting continues until completion, failure, or chain-specific p99 timeout. Use `AbortSignal.timeout()` to set a shorter timeout.

- f1befc2: Add chain-aware retry options for `waitForWithdrawalCompletion` based on per-chain p99 timing data.

  BREAKING CHANGES:
  - Removed `HotWithdrawalPendingError` and `HotWithdrawalCancelledError` exports
  - Removed `OmniTransferNotFoundError` and `OmniTransferDestinationChainHashNotFoundError` exports

- 5b1e80a: Expose optional `signal` parameter in `waitForIntentSettlement()` for timeout/cancellation control
- bba0493: Adds feature routeMigratedPoaTokensThroughOmniBridge. Allowlisted PoA token can be routed through Omni Bridge instead of PoA bridge when this feature is enabled.
- c2519fb: Remove chain argument from createPoaBridgeRoute as it has no effect on behaviour

### Patch Changes

- Updated dependencies [f1befc2]
- Updated dependencies [0af920c]
- Updated dependencies [5b1e80a]
  - @defuse-protocol/internal-utils@0.22.0

## 0.43.3

### Patch Changes

- dc996c9: Bump @hot-labs/omni-sdk to 2.24.3

## 0.43.2

### Patch Changes

- 8bbd5c6: Fix POA bridge withdrawal matching to use assetId instead of index.
- c7738e3: Add `min_gas` to withdrawals, so bridges do not fail with out of gas.
- Updated dependencies [8bbd5c6]
  - @defuse-protocol/internal-utils@0.21.1

## 0.43.1

### Patch Changes

- cddca5b: Simplify verify transfer amount check to avoid fee handling between different withdrawal types (UTXO and non UTXO).
- d3d52d7: Update @hot-labs/omni-sdk from 2.20.2 to 2.24.0

## 0.43.0

### Minor Changes

- 51d25a1: Export `validateAddressFormat` helper for address format validation.

## 0.42.0

### Minor Changes

- a496a01: Add StarkNet chain support via PoA Bridge.
- a5f56be: Add Bitcoin Cash chain support via PoA Bridge.
- ad79b98: Add ADI chain support via HOT Bridge.

### Patch Changes

- Updated dependencies [a496a01]
- Updated dependencies [a5f56be]
  - @defuse-protocol/internal-utils@0.21.0

## 0.41.1

### Patch Changes

- 5963b26: Fix incorrect requested amount in omni bridge min withdrawal amount error that is thrown during validateWithdrawal

## 0.41.0

### Minor Changes

- 3a6d3cc: Update omni sdk to fix issues with near-kit

## 0.40.2

### Patch Changes

- 88e27a6: Fix client build by updating omni sdk lib (build fails due to node imports)

## 0.40.1

### Patch Changes

- 4cf9c72: Update omni sdk to fix client side builds related to node:buffer import

## 0.40.0

### Minor Changes

- ad9f3e5: Throw min withdrawal error with decimal normalisation errors

## 0.39.2

### Patch Changes

- Updated dependencies [2452006]
  - @defuse-protocol/internal-utils@0.20.0

## 0.39.1

### Patch Changes

- Updated dependencies [487f6e2]
  - @defuse-protocol/contract-types@0.4.3
  - @defuse-protocol/internal-utils@0.19.6

## 0.39.0

### Minor Changes

- d3fe3eb: Add support of BTC withdrawals through Omni Bridge

## 0.38.1

### Patch Changes

- Updated dependencies [50b1597]
  - @defuse-protocol/contract-types@0.4.2
  - @defuse-protocol/internal-utils@0.19.5

## 0.38.0

### Minor Changes

- 7b911a8: Add BNB to Omni Bridge supported networks.

## 0.37.2

### Patch Changes

- Updated dependencies [d3c1bfd]
  - @defuse-protocol/contract-types@0.4.1
  - @defuse-protocol/internal-utils@0.19.4

## 0.37.1

### Patch Changes

- Updated dependencies [ae31e9e]
- Updated dependencies [ae31e9e]
  - @defuse-protocol/contract-types@0.4.0
  - @defuse-protocol/internal-utils@0.19.3

## 0.37.0

### Minor Changes

- 27360a5: Change structure of `FeeEstimation`. Now it includes detailed info about fees.

## 0.36.2

### Patch Changes

- Updated dependencies [a241015]
  - @defuse-protocol/internal-utils@0.19.2

## 0.36.1

### Patch Changes

- 7e21e9a: Improve nonce encoding performance, which reduced singing time to half.

## 0.36.0

### Minor Changes

- 78ce1cf: Change return type of `sdk.intentBuilder().buildAndSign()`. Now it returns both `signed` intent and raw `payload`.

## 0.35.1

### Patch Changes

- 8640fc3: Remove 30sec offset from nonce's deadline.
- 8640fc3: Increase salt cache ttl to 5 minutes.

## 0.35.0

### Minor Changes

- a8ff564: Monad mainnet withdrawals are now available through the HOT bridge with the correct 143 network id.

## 0.34.0

### Minor Changes

- 903c092: Add timeout for omni and hot bridges fee requests

## 0.33.2

### Patch Changes

- 39171a2: Save gas on not including storage_deposit with null values

## 0.33.1

### Patch Changes

- 27a6923: Extend generated nonce deadlines by 30 seconds past intent deadlines so solvers can reliably invalidate soon-to-expire quotas.

## 0.33.0

### Minor Changes

- d78f077: Add new `sdk.invalidateNonces()` method.

## 0.32.3

### Patch Changes

- Updated dependencies [2d38a96]
  - @defuse-protocol/contract-types@0.3.1
  - @defuse-protocol/internal-utils@0.19.1

## 0.32.2

### Patch Changes

- 8cfa8a4: fix xlayer

## 0.32.1

### Patch Changes

- 0199fb6: fix litecoin withdrawal

## 0.32.0

### Minor Changes

- 00f0115: Add Litecoin and LayerX support.

### Patch Changes

- Updated dependencies [00f0115]
  - @defuse-protocol/internal-utils@0.19.0

## 0.31.0

### Minor Changes

- ae1afbc: Implement intent hash computation of all standards. Expose `computeIntentHash()` function.

### Patch Changes

- Updated dependencies [ae1afbc]
  - @defuse-protocol/internal-utils@0.18.3

## 0.30.1

### Patch Changes

- ec3976b: Fix importing providers from near-api-js.
- Updated dependencies [ec3976b]
  - @defuse-protocol/internal-utils@0.18.2

## 0.30.0

### Minor Changes

- 9f4538b: Add IntentPayloadBuilder for generating an intent payload.

### Patch Changes

- Updated dependencies [5edb8fa]
  - @defuse-protocol/contract-types@0.3.0
  - @defuse-protocol/internal-utils@0.18.1

## 0.29.2

### Patch Changes

- 8b87855: Fix generating nonce when deadline is overridden via `payload()`.

## 0.29.1

### Patch Changes

- 5f66088: feat: zcash validation for UA address
  - Added support for Unified Addresses for Zcash network in validateAddress function.
- 95bee77: Fix incorrect length calculation for strings with non ASCII characters when calculating ERC-191 hash
- 4e3405d: Prevent negative native fee in Omni bridge withdrawal.

## 0.29.0

### Minor Changes

- 9dfbecf: Add a generation of versioned nonce + its encoding/decoding. Add salt fetching and retry in case of salt reset on contract.

### Patch Changes

- 66dbaa7: Ensure HOT Bridge returns the correct destination tx hash.
- Updated dependencies [9dfbecf]
- Updated dependencies [9dfbecf]
  - @defuse-protocol/contract-types@0.2.0
  - @defuse-protocol/internal-utils@0.18.0

## 0.28.0

### Minor Changes

- 2ebddf9: Add account existence check for explicit(named accounts) for direct bridge
  Add storage deposit cache for direct bridge

### Patch Changes

- Updated dependencies [2ebddf9]
  - @defuse-protocol/internal-utils@0.17.0

## 0.27.0

### Minor Changes

- 8bf4c85: Add new quote params - minWaitMs, maxWaitMs, trustedMetadata.
- 83aee66: Allow prepending and appending other signed intents, so that all of them are executed atomically.

### Patch Changes

- Updated dependencies [8bf4c85]
  - @defuse-protocol/internal-utils@0.16.0

## 0.26.4

### Patch Changes

- 160a024: Enhance NEAR address validation with improved support for different account types
  - Rename `isLegitAccountId` to `validateNearAddress` for better clarity
  - Add specific validation for Ethereum-style implicit accounts (0x prefix, 42 chars)
  - Add validation for NEAR deterministic accounts (0s prefix, 42 chars)
  - Improve validation for standard NEAR implicit accounts (64 hex chars)

- Updated dependencies [160a024]
  - @defuse-protocol/internal-utils@0.15.2

## 0.26.3

### Patch Changes

- dc84a3e: Fix import HotBridge from @hot-labs/omni-sdk.

## 0.26.2

### Patch Changes

- 7087b55: Fix Intents SDK build.

## 0.26.1

### Patch Changes

- c7248dc: Fix running libs in browsers.
- Updated dependencies [c7248dc]
  - @defuse-protocol/contract-types@0.1.2
  - @defuse-protocol/internal-utils@0.15.1

## 0.26.0

### Minor Changes

- da2558d: Enable withdrawing any bridgable token using Omni Bridge, not just whitelisted by Omni Bridge relayer.

## 0.25.0

### Minor Changes

- 4ae37e3: - Allow specifying `accountId` for viem signer in `createIntentSignerViem()` factory.
  - Change signatures of `createIntentSignerNearKeyPair()` and `createIntentSignerViem()`.
- f0fcc2f: Add support for solver api authorization key

### Patch Changes

- Updated dependencies [f0fcc2f]
- Updated dependencies [84f800a]
  - @defuse-protocol/internal-utils@0.15.0

## 0.24.0

### Minor Changes

- 040251a: Add address validation to validateWithdrawal step

### Patch Changes

- Updated dependencies [040251a]
  - @defuse-protocol/internal-utils@0.14.0

## 0.23.1

### Patch Changes

- Updated dependencies [79d0bcd]
- Updated dependencies [322977c]
- Updated dependencies [aa221dc]
  - @defuse-protocol/internal-utils@0.13.0

## 0.23.0

### Minor Changes

- db94b03: Add storage_balance_of check before withdrawing
  Use custom near provider for near requests
  LRU cache for storage deposit
  Cache only successful non-null results
  Export and adjust queryContract from internal-utils package

### Patch Changes

- Updated dependencies [db94b03]
  - @defuse-protocol/internal-utils@0.12.0

## 0.22.2

### Patch Changes

- e5d9a9c: Do not bundle into single file. Use `tsdown` for transpiling.
- Updated dependencies [e5d9a9c]
  - @defuse-protocol/contract-types@0.1.1
  - @defuse-protocol/internal-utils@0.11.1

## 0.22.1

### Patch Changes

- Updated dependencies [b56e8c8]
  - @defuse-protocol/internal-utils@0.11.0

## 0.22.0

### Minor Changes

- 8849ffb: Add `retryOptions` argument to orchestrated `processWithdrawal()`.

## 0.21.0

### Minor Changes

- 5c87173: Add normalisation check

## 0.20.2

### Patch Changes

- 4a930e0: use omni-sdk isBridgeToken for omni token address validation

## 0.20.1

### Patch Changes

- 1cc303b: Bump omni-bridge-sdk from 0.13.1 to 0.17.5

## 0.20.0

### Minor Changes

- 01aa81c: Remove STELLAR_RAW signature type support.

### Patch Changes

- Updated dependencies [01aa81c]
  - @defuse-protocol/internal-utils@0.10.0

## 0.19.3

### Patch Changes

- 7bf883a: fix wait for withdrawal completion retry stoppage

## 0.19.2

### Patch Changes

- 4543eb2: Add missing Tron authentication method to AuthMethod enum.
- Updated dependencies [4543eb2]
  - @defuse-protocol/internal-utils@0.9.1

## 0.19.1

### Patch Changes

- 9a9120a: Update to @hot-labs/omni-sdk@2.20.2

## 0.19.0

### Minor Changes

- 1d9bba2: Return support for omni bridge and refactor it and fix bugs

## 0.18.0

### Minor Changes

- c49717b: Add TIP-191 standard support for Tron wallet signatures.

### Patch Changes

- Updated dependencies [c49717b]
- Updated dependencies [c49717b]
  - @defuse-protocol/internal-utils@0.9.0
  - @defuse-protocol/contract-types@0.1.0

## 0.17.1

### Patch Changes

- 13217ad: Upgrade hot-omni-sdk dependency.

## 0.17.0

### Minor Changes

- 41b04ac: Rename `createOmniWithdrawalRoute()` to `createOmniBridgeRoute()`.
- 9936458: Add stricter validation of `assetId`. Add new `UnsupportedAssetIdError` error.

### Patch Changes

- 9b41de4: When the fee token can't be obtained using exact_out strategy, then fallback to exact_in with x1.2 coef.

## 0.16.4

### Patch Changes

- Updated dependencies [25d2e40]
  - @defuse-protocol/internal-utils@0.8.2

## 0.16.3

### Patch Changes

- ccab9ca: Temporary disable Omni Bridge.

## 0.16.2

### Patch Changes

- Updated dependencies [3cbae8c]
  - @defuse-protocol/internal-utils@0.8.1

## 0.16.1

### Patch Changes

- 3c58f82: Update readme and add missing omni exports
- Updated dependencies [200fc6f]
- Updated dependencies [9b9d6a8]
  - @defuse-protocol/internal-utils@0.8.0

## 0.16.0

### Minor Changes

- 058ecec: Add withdrawal to specific chain via omni bridge

## 0.15.0

### Minor Changes

- 7732be8: Adds omni bridge support

### Patch Changes

- Updated dependencies [f20577a]
- Updated dependencies [7732be8]
- Updated dependencies [9edf920]
  - @defuse-protocol/internal-utils@0.7.0

## 0.14.0

### Minor Changes

- b1195dc: Rename `BridgeSDK` to `IntentsSDK`.

## 0.13.2

### Patch Changes

- aa83092: Make `destinationMemo` field optional.
- 8a637b7: Add `tokenAddress` to `TrustlineNotFoundError`.

## 0.13.1

### Patch Changes

- Updated dependencies [4a66bf7]
  - @defuse-protocol/internal-utils@0.6.0

## 0.13.0

### Minor Changes

- 283a27a: Rename `ticket` to `intentHash` in `IntentPublishResult` type.

## 0.12.0

### Minor Changes

- 82f0a04: Remove `BatchWithdrawalImpl` and `SingleWithdrawalImpl`.
  Introduce more methods for granular control over the execution, which support single and batch withdrawals.

  New intent-specific methods:
  - `signAndSendIntent()`
  - `waitForIntentSettlement()`
  - `getIntentStatus()`

  New withdraw-specific methods:
  - `signAndSendWithdrawalIntent()`
  - `processWithdrawal()` (replacement for deleted classes)

  Changed signatures:
  - `waitForWithdrawalCompletion()`

### Patch Changes

- Updated dependencies [82f0a04]
  - @defuse-protocol/internal-utils@0.5.0

## 0.11.2

### Patch Changes

- Updated dependencies [468246c]
  - @defuse-protocol/internal-utils@0.4.0

## 0.11.1

### Patch Changes

- Updated dependencies [304381d]
- Updated dependencies [304381d]
- Updated dependencies [404647a]
  - @defuse-protocol/internal-utils@0.3.0

## 0.11.0

### Minor Changes

- d51f0db: Bump `@hot-labs/omni-sdk` to v2.16.0.
  Change Stellar RPC URL configuration to include both Horizon and Soroban servers.
- 89554ed: Re-organize package exports.

  Renamed:
  - `CAIP2_NETWORK` -> `Chains` and `Chain` type

  Removed:
  - `HOT_BRIDGE_CHAINS_CAIP2`
  - Intent relayer

  Added:
  - `createPoaBridgeRoute()` and `createHotBridgeRoute()`
  - Types: `BridgeSDKConfig`, `WithdrawalIdentifier`, `NearWithdrawalRouteConfig`, `InternalTransferRouteConfig`, `VirtualChainRouteConfig`, `PoaBridgeRouteConfig`, `HotBridgeRouteConfig`, `NearTxInfo`, `TxInfo`, `TxNoInfo`, `ParsedAssetInfo`, `ILogger`, `RetryOptions`, `NearIntentsEnv`, `IntentPrimitive`, `IntentPayload`, `IntentPayloadFactory`, `IntentRelayParamsFactory`, `MultiPayload`
  - All error types

- 9c47fd3: Add support for withdrawals to Cardano.
- 7c39b2c: Add `onBeforePublishIntent` hook to process intents before publishing.
- 89554ed: Replace `nearRpc`, `evmRpc` and `stellarRpc` configs with a unified `rpc` config. Example:

  ```typescript
  import { Chains, BridgeSDK } from "@defuse-protocol/bridge-sdk";

  const sdk = new BridgeSDK({
    rpc: {
      [Chains.Near]: ["https://rpc.mainnet.near.org"],
      [Chains.Polygon]: ["https://polygon-rpc.com"],
      [Chains.BNB]: ["https://bsc-dataseed.binance.org"],
    },
  });
  ```

### Patch Changes

- e0bc679: Improve withdrawal validation to Stellar: ensure the destination address has a trustline for a token.
- d0340a7: Automatically append withdrawal intents. Example:

  ```typescript
  // Previously
  bridgeSDK.createBatchWithdrawals({
      intent: {
          payload: (intentParams) => ({
              intents: [...moreIntents, ...intentParams.intents],
          })
      }
  )

  // Now
  bridgeSDK.createBatchWithdrawals({
      intent: {
          payload: () => ({
              intents: moreIntents,
          })
      }
  )
  ```

- Updated dependencies [89554ed]
- Updated dependencies [9c47fd3]
  - @defuse-protocol/internal-utils@0.2.0

## 0.10.3

### Patch Changes

- 0b80a13: Update `IntentSignerNEP413` to support formatted signature ("ed25519:<base58>").

## 0.10.2

### Patch Changes

- 1a93def: Revert "fix(bridge-sdk,internal-utils): fix var and type name collisions (#55)"
- Updated dependencies [1a93def]
  - @defuse-protocol/internal-utils@0.1.4

## 0.10.1

### Patch Changes

- 43abe56: Fix variable and type names collisions. E.g. `BlockchainEnum` is exported just a regular object.
- Updated dependencies [43abe56]
  - @defuse-protocol/internal-utils@0.1.3

## 0.10.0

### Minor Changes

- 4a8e639: Add Stellar chain support using Hot bridge:
  - add Stellar to `HOT_BRIDGE_CHAINS_CAIP2` list
  - add new optional `stellarRpc` config
  - add `UnsupportedDestinationMemoError` error

## 0.9.1

### Patch Changes

- Updated dependencies [f270534]
  - @defuse-protocol/internal-utils@0.1.2

## 0.9.0

### Minor Changes

- 390bacc: Add minimum withdrawal amount validation for POA bridge. POA bridge now validates minimum withdrawal amounts (e.g., ZCash requires 1.0 minimum). Adds `MinWithdrawalAmountError`.
- 5f1ed8f: Add new utility functions to create intent signers. Add `createIntentSignerNEP413()`, `createIntentSignerNearKeyPair()` and `createIntentSignerViem()`.
- 237943b: Change `ParsedAssetInfo` to include `bridgeName` instead of `route`. Export `BridgeNameEnum` and `RouteConfig`.

### Patch Changes

- 237943b: Add new utility functions for creating route configs:
  - `createInternalTransferRoute()`
  - `createNearWithdrawalRoute()`
  - `createVirtualChainRoute()`
  - `createDefaultRoute()`
- 6d588d6: Make `evmRpc` optional, fallback to public URLs.
- Updated dependencies [390bacc]
- Updated dependencies [61d00ec]
- Updated dependencies [6d588d6]
- Updated dependencies [fbe2b7c]
  - @defuse-protocol/internal-utils@0.1.1

## 0.8.1

### Patch Changes

- 8734397: Fix passing Near RPC URLs to omni-sdk.

## 0.8.0

### Minor Changes

- 8e3839b: Reset dependencies versions to avoid conflicts.

### Patch Changes

- Updated dependencies [8e3839b]
  - @defuse-protocol/internal-utils@0.1.0

## 0.7.6

### Patch Changes

- ef20268: Allow to pass logger to `createWithdrawal()`, `createBatchWithdrawals()`, `estimateWithdrawalFee()` and `waitForWithdrawalCompletion()`.
- Updated dependencies [ef20268]
- Updated dependencies [6394062]
  - @defuse-protocol/internal-utils@0.0.12

## 0.7.5

### Patch Changes

- Updated dependencies [41986b2]
  - @defuse-protocol/internal-utils@0.0.11

## 0.7.4

### Patch Changes

- c626563: Fix passing `msg` when withdrawing wrap.near
- Updated dependencies [8fa7da6]
  - @defuse-protocol/internal-utils@0.0.10

## 0.7.3

### Patch Changes

- a4624a8: Update version of near-api-js
- 1d789ed: Add optional `nearRpc` config.
- Updated dependencies [a4624a8]
- Updated dependencies [345b2d8]
- Updated dependencies [1d789ed]
  - @defuse-protocol/internal-utils@0.0.9

## 0.7.2

### Patch Changes

- cb50e56: Add new method `getWithdrawal()` to batch withdrawals.
- f98bcec: Add support for Sui and Aptos networks in the POA bridge

## 0.7.1

### Patch Changes

- 33ff7a1: Add a new optional parameter to SDK `env` ("production" or "stage"). Depending on the passed environment:
  - will be used the appropriate API servers for POA Bridge and Solver Relay.
  - POA Bridge will handle only either `omft.near` or `stft.near` tokens.
- 88ee477: Allow specifying wait_ms parameter for fee quotes.
- 127041a: Allow to pass `retryOptions` to POA's `waitForWithdrawalCompletion`. By default, it retries for 2 mins.
- 49ea900: Add mandatory `referral` parameter to SDK. Allow to set `referral` per withdrawal.
- 78fcfbd: Allow to pass custom `msg` when withdrawing to Near
- 29579ce: Export config related variables and functions (`config`, `configureSDK`, `configsByEnvironment` and `NearIntentsEnv`) from the package.
- d13a98a: Export `WithdrawalParams` type.
- e435f9c: Export new constant `HOT_BRIDGE_CHAINS_CAIP2` which is an array of CAIP2 strings that HOT Bridge suppports.
- dc89480: Export `CAIP2_NETWORK` enum like object.
- db52295: Allow specifying POA bridge and Solver API URLs per RPC call.
- a6ba8c6: Add signal and retryOptions to `waitForWithdrawalCompletion`.
- Updated dependencies [cdd7633]
- Updated dependencies [84ce5e1]
- Updated dependencies [127041a]
- Updated dependencies [48ac772]
- Updated dependencies [29579ce]
- Updated dependencies [ce86177]
- Updated dependencies [db52295]
- Updated dependencies [98ad047]
  - @defuse-protocol/internal-utils@0.0.8

## 0.7.0

### Minor Changes

- d5feb37: Add support for withdrawals to virtual chains with non-ETH base token. Change `bridgeConfig` for `aurora_engine`, require to explicitly specify `proxyTokenContractId`.

## 0.6.0

### Minor Changes

- 481cb85: Add Intents bridge for withdrawing within the Intents.
- 7064be6: Add new method `addWithdrawal()` to `BatchWithdrawalImpl` to allow appending a withdrawal to existing batch.
  Add new method `withdrawalsCount()` to `BatchWithdrawalImpl` that returns total withdrawals number.

### Patch Changes

- f235808: Allow specifying intent signer per withdrawal

## 0.5.2

### Patch Changes

- 5fb866c: Fix estimating native NEAR withdrawal

## 0.5.1

### Patch Changes

- b06d635: Add CommonJS versions of packages
- 8187ec7: Allow to pass entire withdrawal params object to `estimateWithdrawalFee`
- Updated dependencies [b06d635]
  - @defuse-protocol/contract-types@0.0.3
  - @defuse-protocol/internal-utils@0.0.7

## 0.5.0

### Minor Changes

- 15d57f2: Add Avalanche network support to HOT bridge

## 0.4.1

### Patch Changes

- d6fcfa4: Fix incorrect fee asset ID for Optimism

## 0.4.0

### Minor Changes

- 7af5822: Add Optimism network support to HOT bridge

## 0.3.2

### Patch Changes

- 982c597: Relax on `sdk.estimateWithdrawalFee` type

## 0.3.1

### Patch Changes

- 93f9d6a: Relax on `estimateWithdrawalFee` type

## 0.3.0

### Minor Changes

- 547f6d6: Format destination tx hash. Update `waitForWithdrawalCompletion` interface.

## 0.2.0

### Minor Changes

- 0a2e898: Add support for AuroraEngine chains

## 0.1.10

### Patch Changes

- f3d0b26: Fix withdrawn amount of native token

## 0.1.9

### Patch Changes

- 3bd9c13: Fix fee asset id for TON

## 0.1.8

### Patch Changes

- 71237a9: Store fee estimation in FeeExceedsAmountError error

## 0.1.7

### Patch Changes

- 51c9025: Export `FeeExceedsAmountError`

## 0.1.6

### Patch Changes

- Updated dependencies [de91a66]
  - @defuse-protocol/internal-utils@0.0.6

## 0.1.5

### Patch Changes

- 2e8417a: Fix importing commonjs packages
- Updated dependencies [2e8417a]
  - @defuse-protocol/internal-utils@0.0.5

## 0.1.4

### Patch Changes

- 59510fb: Export FeeEstimation type

## 0.1.3

### Patch Changes

- f842479: Add all supported chains by POA
- affa4e6: Add TON fee token
- Updated dependencies [f842479]
  - @defuse-protocol/internal-utils@0.0.4

## 0.1.2

### Patch Changes

- 5684e83: Fix workspace:\* version
- Updated dependencies [5684e83]
  - @defuse-protocol/internal-utils@0.0.3

## 0.1.1

### Patch Changes

- Updated dependencies [febce69]
  - @defuse-protocol/internal-utils@0.0.2

## 0.1.0

### Minor Changes

- 578992d: Simplify overriding the intent payload
- b9340e7: Derive bridge for a withdrawn asset from its name
- 25f8859: Remove `sourceAddress`, derive it from `assetId`
- 32a47e1: Automatically unwrap wNEAR upon withdrawal
- 14c9421: Simplify instantiation of the sdk
- 5c01d58: Remove `destinationChain` field and derive chain information from `assetId`

### Patch Changes

- 60e1a04: Fix withdrawing NEP-141 to account without storage
- bcba3fc: Mark all packages as side effect free
- e16e83b: Create internal-utils package instead of defuse-sdk use
- Updated dependencies [bcba3fc]
- Updated dependencies [e16e83b]
  - @defuse-protocol/contract-types@0.0.2
  - @defuse-protocol/internal-utils@0.0.1

## 0.0.2

### Patch Changes

- 3d97f8c: Bump @hot-labs/omni-sdk to 2.8.3 and get rid of monkey-patch

## 0.0.1

### Patch Changes

- 1eb75f5: Initial release
- Updated dependencies [1eb75f5]
  - @defuse-protocol/contract-types@0.0.1
