import { bech32, bech32m } from "@scure/base";
import { describe, expect, it } from "vitest";
import {
	validateAddress,
	validateLitecoinAddress,
	validateBchAddress,
	validateCardanoAddress,
	validateDashAddress,
	validateQuantusAddress,
	validatePearlAddress,
} from "./validateAddress";
import { Chains } from "./caip2";
describe("validateNearAddress", () => {
	it("accepts named accounts", () => {
		expect(validateAddress("alice.near", Chains.Near)).toBe(true);
		expect(validateAddress("bob.testnet", Chains.Near)).toBe(true);
		expect(validateAddress("ab", Chains.Near)).toBe(true);
	});

	it("accepts sub-accounts", () => {
		expect(validateAddress("app.alice.near", Chains.Near)).toBe(true);
	});

	it("accepts accounts with hyphens and underscores", () => {
		expect(validateAddress("my-account.near", Chains.Near)).toBe(true);
		expect(validateAddress("my_account.near", Chains.Near)).toBe(true);
	});

	it("accepts NEAR implicit accounts (64 hex chars)", () => {
		expect(validateAddress("a".repeat(64), Chains.Near)).toBe(true);
	});

	it("accepts ETH implicit accounts (0x + 40 hex chars)", () => {
		expect(validateAddress(`0x${"a".repeat(40)}`, Chains.Near)).toBe(true);
	});

	it("accepts NEAR deterministic accounts (0s + 40 hex chars)", () => {
		expect(validateAddress(`0s${"a".repeat(40)}`, Chains.Near)).toBe(true);
	});

	it("rejects accounts shorter than 2 characters", () => {
		expect(validateAddress("a", Chains.Near)).toBe(false);
		expect(validateAddress("", Chains.Near)).toBe(false);
	});

	it("rejects accounts longer than 64 characters", () => {
		expect(validateAddress("a".repeat(65), Chains.Near)).toBe(false);
	});

	it("rejects uppercase characters", () => {
		expect(validateAddress("Alice.near", Chains.Near)).toBe(false);
	});

	it("rejects accounts with invalid characters", () => {
		expect(validateAddress("alice@near", Chains.Near)).toBe(false);
		expect(validateAddress("alice near", Chains.Near)).toBe(false);
	});

	it("rejects accounts starting or ending with separator", () => {
		expect(validateAddress("-alice.near", Chains.Near)).toBe(false);
		expect(validateAddress("alice-.near", Chains.Near)).toBe(false);
		expect(validateAddress(".alice.near", Chains.Near)).toBe(false);
	});

	it("rejects checksummed ETH addresses", () => {
		expect(
			validateAddress(
				"0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed",
				Chains.Near,
			),
		).toBe(false);
	});
});
describe("validateBtcAddress", () => {
	it("accepts valid addresses", () => {
		const valid = [
			// P2PKH (1...)
			"18HNgVKMwjNjYWey68FZUV7R4pmyojuv2j",
			"1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2",
			"17VZNX1SN5NtKa8UQFxwQbFeFc3iqRYhem",
			// P2SH (3...)
			"3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy",
			// Bech32 SegWit v0 (bc1q...)
			"bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq",
			"bc1q34aq5drpuwy3wgl9lhup9892qp6svr8ldzyy7c",
			"bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4",
			"bc1q973xrrgje6etkkn9q9azzsgpxeddats8ckvp5s",
			"BC1Q973XRRGJE6ETKKN9Q9AZZSGPXEDDATS8CKVP5S",
			"BC1QW508D6QEJXTDG4Y5R3ZARVARY0C5XW7KV8F3T4",
			// Bech32m Taproot / P2TR (bc1p...)
			"bc1p5d7rjq7g6rdk2yhzks9smlaqtedr4dekq08ge8ztwac72sfr9rusxg3297",
			"bc1ptxs597p3fnpd8gwut5p467ulsydae3rp9z75hd99w8k3ljr9g9rqx6ynaw",
			// Mainnet Bech32 P2WSH
			"bc1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3qccfmv3",
		];

		for (const address of valid) {
			expect(validateAddress(address, Chains.Bitcoin)).toBe(true);
		}
	});

	it("rejects invalid or not supported addresses", () => {
		const invalid = [
			// Extra characters at start (not base58)
			"018HNgVKMwjNjYWey68FZUV7R4pmyojuv2j",
			// Invalid characters (0, O, I, l are not in base58)
			"1BvBMSEYstWetqTFn5Au4m4GFg7xJaNON2",
			// INVALID Bitcoin - last char changed (bad checksum)
			"1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN3",
			// INVALID Bitcoin - middle char changed (bad checksum)
			"1BvBMSEYstWetqTFn5Au4m4GFg7xJbNVN2",
			// Invalid first character
			"28HNgVKMwjNjYWey68FZUV7R4pmyojuv2j",
			// Too short
			"1BvBMSEYstWetqTFn5Au",
			"x",
			// Invalid bech32 prefix
			"tc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq",
			// Testnet P2PKH
			"mipcBbFg9gMiCh81Kj8tqqdgoZub1ZJRfn",
			// Invalid P2PKH
			"17VZNX1SN5NtKa8UFFxwQbFeFc3iqRYhem",
			// Testnet P2SH
			"2MzQwSSnBHWHqSAqtTVQ6v47XtaisrJa1Vc",
			// invalid P2PKH (bad checksum)
			"17VZNX1SN5NtKa8UFFxwQbFFFc3iqRYhem",
			// Testnet Bech32 P2WPKH
			"tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx",
			// Regtest Bech32 P2WPKH
			"bcrt1q6z64a43mjgkcq0ul2znwneq3spghrlau9slefp",
			// Testnet Bech32 P2TR
			"tb1p84x2ryuyfevgnlpnxt9f39gm7r68gwtvllxqe5w2n5ru00s9aquslzggwq",
			// Regtest Bech32 P2TR
			"bcrt1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqc8gma6",
			// Testnet Bech32 P2WSH
			"tb1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3q0sl5k7",
			// Regtest Bech32 P2WSH
			"bcrt1q5n2k3frgpxces3dsw4qfpqk4kksv0cz96pldxdwxrrw0d5ud5hcqzzx7zt",
			// Invalid Bech32
			"bc1qw508d6qejxtdg4y5r3zrrvary0c5xw7kv8f3t4",
		];

		for (const address of invalid) {
			expect(validateAddress(address, Chains.Bitcoin)).toBe(false);
		}
	});
});

describe("validateEthAddress", () => {
	it("accepts valid checksummed addresses", () => {
		expect(
			validateAddress(
				"0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed",
				Chains.Ethereum,
			),
		).toBe(true);
	});

	it("accepts lowercase addresses (valid format)", () => {
		expect(
			validateAddress(
				"0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed",
				Chains.Ethereum,
			),
		).toBe(true);
	});

	it("rejects invalid addresses", () => {
		expect(validateAddress("0x123", Chains.Ethereum)).toBe(false);
		expect(validateAddress("not-an-address", Chains.Ethereum)).toBe(false);
		// Invalid checksum (mixed case but wrong)
		expect(
			validateAddress(
				"0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD",
				Chains.Ethereum,
			),
		).toBe(false);
	});
});

describe("validateAleoAddress", () => {
	it("accepts valid bech32m addresses", () => {
		const valid = [
			// From existing tests
			"aleo1dg722m22fzpz6xjdrvl9tzu5t68zmypj5p74khlqcac0gvednygqxaax0j",
			"aleo1hd0xpfhlys8npclk5mwzs8mrjtst4tf6ww2kqeauhtajma2duyyqy74d2m",
			"aleo1utccvqnv2wudda5zp4seuj0a72ln43w5m5njkckcfgc4jkccyyzsezysts",
			"aleo1lakx4yl4anysx0uygkaq87pteev4rnzm9gkhfx6f8ae7yvg0a5ps5tcj0j",
			"aleo1xqtecvkjs5chpah5afgv6vmege0c6yzvqzj7st5x63lqhh8mg5xqcnxp7r",
			// From snarkVM console/account test constants
			"aleo1wvgwnqvy46qq0zemj0k6sfp3zv0mp77rw97khvwuhac05yuwscxqmfyhwf",
			// From ProvableHQ SDK test data (account-data.ts)
			"aleo184vuwr5u7u0ha5f5k44067dd2uaqewxx6pe5ltha5pv99wvhfqxqv339h4",
			"aleo1j7qxyunfldj2lp8hsvy7mw5k8zaqgjfyr72x2gh3x4ewgae8v5gscf5jh3",
			"aleo1rhgdu77hgyqd3xjj8ucu3jj9r2krwz6mnzyd80gncr5fxcwlh5rsvzp9px",
			"aleo1n43sa2tl5zu28nma3uklpq77gg67rsvg6m460gkzref4ps9wlvgqdvlemw",
			// From ProvableHQ SDK test data (records.ts)
			"aleo12a4wll9ax6w5355jph0dr5wt2vla5sss2t4cnch0tc3vzh643v8qcfvc7a",
			"aleo1j92w9mhqznj2hvufad796y8suykjppk7f6n6xmncmktfm95vggzqx4sjlh",
			"aleo1vskzxa2qqgnhznxsqh6tgq93c30sfkj6xqwe7sr85lgjkexjlcxs3lxhy3",
			"aleo1q8zc0asncaw9d83ft2dynyqz08fcpq3p40depmrj4wjda28rdvrsvegg45",
			"aleo1jqnajd8g6ezqjq0eefm4zeqynwx6vzed8flnkmejw0afy09dusrszzk46k",
			// From ProvableHQ SDK wasm tests (credits.aleo program)
			"aleo1lqmly7ez2k48ajf5hs92ulphaqr05qm4n8qwzj8v0yprmasgpqgsez59gg",
		];

		for (const address of valid) {
			expect(validateAddress(address, Chains.Aleo)).toBe(true);
		}
	});

	it("rejects bech32m-encoded addresses that are not on the elliptic curve", () => {
		const offCurve = [
			// Original test vector
			"aleo18kqq6556r4kk5vcth0h84l4hxlsqgm70jum4aeylvy7es0ew9yzqcj9jzh",
			// Generated: valid bech32m, 32-byte payload, but y² is a non-quadratic residue
			// x=1
			"aleo1qyqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqhezjc8",
			// x=3
			"aleo1qvqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqm4th9s",
			// x=4
			"aleo1qsqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqf8qw3l",
			// x=12
			"aleo1pcqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqhjxjjn",
			// Mixed byte pattern
			"aleo1vsqqqqqqqqqqqqqqqqqqqqqqluqqqqqqqqqqqqqqqqqqqqqq4vqqtzmh99",
		];

		for (const address of offCurve) {
			expect(validateAddress(address, Chains.Aleo)).toBe(false);
		}
	});

	it("rejects addresses with wrong prefix", () => {
		// Wrong prefix (not 'aleo')
		expect(
			validateAddress(
				"near1dg722m22fzpz6xjdrvl9tzu5t68zmypj5p74khlqcac0gvednygqxaax0j",
				Chains.Aleo,
			),
		).toBe(false);
	});

	it("rejects addresses with invalid bech32m checksum", () => {
		// Invalid checksum (changed last character from 'j' to 'k')
		expect(
			validateAddress(
				"aleo1dg722m22fzpz6xjdrvl9tzu5t68zmypj5p74khlqcac0gvednygqxaax0k",
				Chains.Aleo,
			),
		).toBe(false);
	});

	it("rejects addresses that are too short", () => {
		expect(validateAddress("aleo1dg722m22fzpz6", Chains.Aleo)).toBe(false);
	});

	it("rejects addresses with extra characters", () => {
		expect(
			validateAddress(
				"xaleo1dg722m22fzpz6xjdrvl9tzu5t68zmypj5p74khlqcac0gvednygqxaax0j",
				Chains.Aleo,
			),
		).toBe(false);
		expect(
			validateAddress(
				"aleo1dg722m22fzpz6xjdrvl9tzu5t68zmypj5p74khlqcac0gvednygqxaax0jx",
				Chains.Aleo,
			),
		).toBe(false);
	});

	it("rejects completely invalid strings", () => {
		expect(validateAddress("not-an-aleo-address", Chains.Aleo)).toBe(false);
		expect(validateAddress("aleo1", Chains.Aleo)).toBe(false);
		expect(validateAddress("aleo1xyz", Chains.Aleo)).toBe(false);
		expect(validateAddress("", Chains.Aleo)).toBe(false);
	});
});

describe("validateSolAddress", () => {
	it("accepts valid addresses", () => {
		expect(
			validateAddress(
				"9FfbHZxQZX3J3oVRjuZZ1gygpViwz7rU1cqAC2kkDe3R",
				Chains.Solana,
			),
		).toBe(true);
		expect(
			validateAddress(
				"AcbDFdRyw6baL2gJR1oZKCUGaRBi94kBEoNWMzYyZejC",
				Chains.Fogo,
			),
		).toBe(true);
	});

	it("rejects invalid addresses", () => {
		expect(validateAddress("invalid-solana-address", Chains.Solana)).toBe(
			false,
		);
	});
});

describe("validateDogeAddress", () => {
	it("accepts valid addresses", () => {
		const valid = [
			"D86DwJpYsyV7nTP2ib5qdwGsb2Tj7LgzPP",
			"A86DwJpYsyV7nTP2ib5qdwGsb2Tj7LgzPP",
		];

		for (const address of valid) {
			expect(validateAddress(address, Chains.Dogecoin)).toBe(true);
		}
	});

	it("rejects addresses with extra characters", () => {
		expect(
			validateAddress("xD86DwJpYsyV7nTP2ib5qdwGsb2Tj7LgzPP", Chains.Dogecoin),
		).toBe(false);
		expect(
			validateAddress("D86DwJpYsyV7nTP2ib5qdwGsb2Tj7LgzPPx", Chains.Dogecoin),
		).toBe(false);
	});
});

describe("validateXrpAddress", () => {
	it("accepts valid classic addresses", () => {
		expect(
			validateAddress("rDsbeomae4FXwgQTJp9Rs64Qg9vDiTCdBv", Chains.XRPL),
		).toBe(true);
	});

	it("rejects invalid addresses", () => {
		expect(validateAddress("invalid-xrp-address", Chains.XRPL)).toBe(false);
	});
});

describe("validateTronAddress", () => {
	it("accepts valid base58 addresses", () => {
		expect(
			validateAddress("TGNZdiQV31H3JvTtC1yH6yuipnqs6LN2Jv", Chains.Tron),
		).toBe(true);
	});

	it("rejects invalid addresses", () => {
		expect(validateAddress("invalid-tron-address", Chains.Tron)).toBe(false);
	});
});

// Test addresses from ton-core and tonweb test suites:
// https://github.com/ton-org/ton-core/blob/main/src/address/Address.spec.ts
describe("validateTonAddress", () => {
	it("accepts mainnet bounceable addresses (EQ)", () => {
		const valid = [
			// ton-core Address.spec.ts — all four variants share the same hash
			"EQAs9VlT6S776tq3unJcP5Ogsj-ELLunLXuOb1EKcOQi4wJB",
			// tonweb test addresses
			"EQB6-6po0yspb68p7RRetC-hONAz-JwxG9514IEOKw_llXd5",
			"EQDhZBNuiJoWgq-0xEc0A46-nIcEKAQbS-0MkWU_I2LEp3Ty",
			"EQC4FOmjcQAw2U-e00I-7Fs-NLiEF7lNQUxVpqOJ-ZKh-dGt",
			"EQBvI0aFLnw2QbZgjMPCLRdtRHxhUyinQudg6sdiohIwg5jL",
			"EQDjVXa_oltdBP64Nc__p397xLCvGm2IcZ1ba7anSW0NAkeP",
			"EQCRGnccIFznQqxm_oBm8PHz95iOe89Oe6hRAhSlAaMctuo6",
		];
		for (const address of valid) {
			expect(validateAddress(address, Chains.TON)).toBe(true);
		}
	});

	it("accepts mainnet non-bounceable addresses (UQ)", () => {
		const valid = [
			// ton-core Address.spec.ts
			"UQAs9VlT6S776tq3unJcP5Ogsj-ELLunLXuOb1EKcOQi41-E",
			// tonweb test addresses
			"UQCHYR_fbDjjr1dtyMmgBbH3HSBAgSNwHdOZvAbgkNOV2n2D",
			"Uf8KrqWGw1CTcUHRgqZE57aKBeSOK0iuxduwtlTHusmD5PWf",
		];
		for (const address of valid) {
			expect(validateAddress(address, Chains.TON)).toBe(true);
		}
	});

	// HOT SDK uses @ton/core's Address.parse, which accepts both URL-safe
	// (-, _) and standard (+, /) base64. Validation must accept both too,
	// otherwise we'd block wallets that emit standard base64.
	it("accepts mainnet addresses in standard-base64 charset (+, /)", () => {
		const valid = [
			"EQAs9VlT6S776tq3unJcP5Ogsj+ELLunLXuOb1EKcOQi4wJB",
			"UQAs9VlT6S776tq3unJcP5Ogsj+ELLunLXuOb1EKcOQi41+E",
		];
		for (const address of valid) {
			expect(validateAddress(address, Chains.TON)).toBe(true);
		}
	});

	it("still rejects testnet addresses in standard-base64 charset", () => {
		const testnet = [
			"kQAs9VlT6S776tq3unJcP5Ogsj+ELLunLXuOb1EKcOQi47nL",
			"0QAs9VlT6S776tq3unJcP5Ogsj+ELLunLXuOb1EKcOQi4+QO",
		];
		for (const address of testnet) {
			expect(validateAddress(address, Chains.TON)).toBe(false);
		}
	});

	it("rejects testnet bounceable addresses (kQ / kf)", () => {
		const testnet = [
			// ton-core Address.spec.ts
			"kQAs9VlT6S776tq3unJcP5Ogsj-ELLunLXuOb1EKcOQi47nL",
			// tonweb — test giver address
			"kf_8uRo6OBbQ97jCx2EIuKm8Wmt6Vb15-KsQHFLbKSMiYIny",
			"kf_sPxv06KagKaRmOOKxeDQwApCx3i8IQOwv507XD51JOLka",
			"kQAu6bT9Twd8myIygMNXY9-e2rC0GsINNvQAlnfflcOv4rie",
		];
		for (const address of testnet) {
			expect(validateAddress(address, Chains.TON)).toBe(false);
		}
	});

	it("rejects testnet non-bounceable addresses (0Q)", () => {
		const testnet = [
			// ton-core Address.spec.ts
			"0QAs9VlT6S776tq3unJcP5Ogsj-ELLunLXuOb1EKcOQi4-QO",
			// tonweb test addresses
			"0QAyni3YDAhs7c-7imWvPyEbMEeVPMX8eWDLQ5GUe-B-Bl9Z",
			"0QAu6bT9Twd8myIygMNXY9-e2rC0GsINNvQAlnfflcOv4uVb",
		];
		for (const address of testnet) {
			expect(validateAddress(address, Chains.TON)).toBe(false);
		}
	});

	it("rejects address with invalid checksum", () => {
		// Last character changed from B to A — corrupts the CRC bytes
		expect(
			validateAddress(
				"EQAs9VlT6S776tq3unJcP5Ogsj-ELLunLXuOb1EKcOQi4wJA",
				Chains.TON,
			),
		).toBe(false);
	});

	it("rejects truncated address", () => {
		expect(
			validateAddress(
				"EQAs9VlT6S776tq3unJcP5Ogsj-ELLunLXuOb1EKcOQi4wJ",
				Chains.TON,
			),
		).toBe(false);
	});

	// PoA uses ":" as a delimiter in withdrawal memos, so raw addresses
	// ("<workchain>:<hex>") would break withdrawals. Only friendly form is supported.
	it("rejects raw format addresses", () => {
		const raw = [
			"0:2cf55953e92efbeadab7ba725c3f93a0b23f842cbba72d7b8e6f510a70e422e3",
			"-1:3333333333333333333333333333333333333333333333333333333333333333",
			"0:2CF55953E92EFBEADAB7BA725C3F93A0B23F842CBBA72D7B8E6F510A70E422E3",
		];
		for (const address of raw) {
			expect(validateAddress(address, Chains.TON)).toBe(false);
		}
	});

	it("rejects URI-prefixed address", () => {
		expect(
			validateAddress(
				"ton://EQAs9VlT6S776tq3unJcP5Ogsj-ELLunLXuOb1EKcOQi4wJB",
				Chains.TON,
			),
		).toBe(false);
	});

	it("rejects empty string", () => {
		expect(validateAddress("", Chains.TON)).toBe(false);
	});
});

describe("validateSuiAddress", () => {
	it("accepts valid addresses", () => {
		expect(
			validateAddress(
				"0x3a5e9d40e8bb62a7f6f8b6d934a1e42a7a2f5cc1cb122c1b9a8d2f6cb09a8712",
				Chains.Sui,
			),
		).toBe(true);
	});

	it("rejects invalid addresses", () => {
		expect(validateAddress("0x123", Chains.Sui)).toBe(false);
	});
});

describe("validateStellarAddress", () => {
	it("accepts valid addresses", () => {
		expect(
			validateAddress(
				"GAXQC6TWRKQ4TK7OVADU2DQMXHFYUDHGO6JIIIHLDD7RTBHYHXPSNUTV",
				Chains.Stellar,
			),
		).toBe(true);
	});

	it("rejects addresses with extra characters", () => {
		expect(
			validateAddress(
				"xGAXQC6TWRKQ4TK7OVADU2DQMXHFYUDHGO6JIIIHLDD7RTBHYHXPSNUTV",
				Chains.Stellar,
			),
		).toBe(false);
		expect(
			validateAddress(
				"GAXQC6TWRKQ4TK7OVADU2DQMXHFYUDHGO6JIIIHLDD7RTBHYHXPSNUTVx",
				Chains.Stellar,
			),
		).toBe(false);
	});

	it("rejects addresses with invalid checksum", () => {
		expect(
			validateAddress(
				"GAXQC6TWRKQ4TK7OVADU2DQMXHFYUDHGO6JIIIHLDD7RTBHYHXPSNUTW",
				Chains.Stellar,
			),
		).toBe(false);
	});

	it("rejects asset in `<code>:<issuer>` format", () => {
		expect(
			validateAddress(
				"USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
				Chains.Stellar,
			),
		).toBe(false);
	});
});

describe("validateAptosAddress", () => {
	it("accepts valid addresses", () => {
		expect(
			validateAddress(
				"0xbc3557a52bcac15d470e6ffa421eeea105baffd8471d6aa2c0238380f363ccd3",
				Chains.Aptos,
			),
		).toBe(true);
	});

	it("rejects invalid addresses", () => {
		expect(validateAddress("0x123", Chains.Aptos)).toBe(false);
		expect(
			validateAddress(
				"bc3557a52bcac15d470e6ffa421eeea105baffd8471d6aa2c0238380f363ccd3",
				Chains.Aptos,
			),
		).toBe(false);
	});
});

describe("validateMovementAddress", () => {
	it("accepts valid Movement addresses", () => {
		expect(
			validateAddress(
				"0xbc3557a52bcac15d470e6ffa421eeea105baffd8471d6aa2c0238380f363ccd3",
				Chains.Movement,
			),
		).toBe(true);
		expect(validateAddress("0xa", Chains.Movement)).toBe(true);
		expect(validateAddress("a", Chains.Movement)).toBe(true);
		expect(
			validateAddress(
				"bc3557a52bcac15d470e6ffa421eeea105baffd8471d6aa2c0238380f363ccd",
				Chains.Movement,
			),
		).toBe(true);
	});

	it("rejects invalid Movement addresses", () => {
		expect(validateAddress("0x123", Chains.Movement)).toBe(false);
		expect(
			validateAddress(
				"bc3557a52bcac15d470e6ffa421eeea105baffd8471d6aa2c0238380f36",
				Chains.Movement,
			),
		).toBe(false);
		expect(validateAddress("0X1", Chains.Movement)).toBe(false);
	});
});

describe("validateCardanoAddress", () => {
	it("accepts valid mainnet addresses", () => {
		expect(
			validateCardanoAddress(
				"addr1qxg5fnc2dfssnhzygvkqzzy2fcqcph533ek58jngqksaqjwwk2uhs32lj8zh62fq5zdeawrshdfp23t5vcm538glyn6sqngmem",
			),
		).toBe(true);
	});

	it("rejects testnet addresses", () => {
		// testnet prefix is addr_test, not addr
		expect(
			validateCardanoAddress(
				"addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp",
			),
		).toBe(false);
	});
});

describe("validateStarknetAddress", () => {
	it("accepts valid addresses", () => {
		expect(
			validateAddress(
				"0x049d36570d4e46f48e99674bd3fcc84644ddd6b96f7c741b1562b82f9e004dc7",
				Chains.Starknet,
			),
		).toBe(true);
		// Short addresses are valid (leading zeros omitted)
		expect(validateAddress("0x1", Chains.Starknet)).toBe(true);
	});

	it("rejects invalid addresses", () => {
		expect(validateAddress("not-an-address", Chains.Starknet)).toBe(false);
		// Too long (65 hex chars after 0x)
		expect(
			validateAddress(
				"0x049d36570d4e46f48e99674bd3fcc84644ddd6b96f7c741b1562b82f9e004dc7a",
				Chains.Starknet,
			),
		).toBe(false);
	});
});

describe("validateZcashAddress", () => {
	const validTransparentAddress = "t1Q879cLgqaCd7zKRi79wQYuGBenmNX6cKn";
	const invalidTransparentAddress = "t1r2VHBwC5eAnZB22YNFSJg8iFtWgoAEKW000";

	// Synthetic UAs generated via ZIP 316 F4Jumble with deterministic receiver bytes.
	const uaOrchardOnly =
		"u1mvjnzd2jv4mwpzv0v5ze2p8d0txt4erah3ffx2m68wz74et90nx2wzhvxkv4kdaw2e5lv5c59f8r8j3cnev277jjgljywujnkct3q6kq";
	const uaSaplingOnly =
		"u1c4q5lx2m27v5n8m0v8eeehd3zy43a27v8ze7thlns6njkea00f8p5e6an3hhsa3cmzvhdcgxjmyfpw6v8wxq35gh74hsrw7z2c2ze2y7";
	const uaP2pkhSapling =
		"u1t9qnfm852emx7a8am0pg5ygh3s4astw5t60lnw6w40043vz8hz6v8a8ew8yk79wfykemjdfw4h7gkpsmyw4nkqud2f826mrx2rmr6xpun05mdn50jd08qvdspqvtnrt32xsn50wyzdt";
	const uaP2shSapling =
		"u165jnk429hv09y4xuhetfryln6y8fnk826c95h74nhypptdsz6quvy23yjms04dwn8ql5t04lq0a8xr23mslg5z330p9kseu8xaffpggz5pdtewh0e6ktfaa3qprjsa884httqkas78a";
	const uaSaplingOrchard =
		"u1x08faycv384llwet8r8zedp0w8axcjtckhpv03sj0anft683j2ku9lfamp5q60avusdt4xkg2rlf6nq7pxy444jm3lwtequrzwxm5d8dgcy023fjl4hh4j68c8uuy79v6dk4j5w042zl5wk3vgwatvfr8rlky09vwkjw5yltrqreyr3f";
	const uaP2pkhSaplingOrchard =
		"u1ngljcknkpc3k59rg493pz2fck9u7pd3fhq7yc45rt92s3c97rcm3nxxs659vn9d8u4n4x65yfsav90t0am2yea9huj8fgk8hzmh5w5g0sxdrm4q2dyp4jq839srf435uwxnvjf2xzaa9awprt76zrq45ppy60rzlru6p2t87el9m3syfn36jfdl5ts0kmyd629paqwfcqddnw8s6t3l";
	// Real orchard-only UA from Zcash explorer.
	const uaRealOrchardOnly =
		"u1fasx684eaqjej3rvn7kjnjsymdm8mdv66nuym9uh9xznmf3skz6zz0qt3q3cflw8cgy8cfndran77a4e797q7t32u779q9halyx7djty";

	it("accepts a valid transparent address", () => {
		expect(validateAddress(validTransparentAddress, Chains.Zcash)).toBe(true);
	});

	it("accepts a valid P2SH transparent address", () => {
		// zcash/librustzcash components/zcash_address/src/encoding.rs `transparent` test vector
		expect(
			validateAddress("t3JZcvsuaXE6ygokL4XUiZSTrQBUoPYFnXJ", Chains.Zcash),
		).toBe(true);
	});

	it("accepts a valid mainnet P2PKH transparent address", () => {
		// zcash/librustzcash components/zcash_address/src/encoding.rs `transparent` test vector
		expect(
			validateAddress("t1Hsc1LR8yKnbbe3twRp88p6vFfC5t7DLbs", Chains.Zcash),
		).toBe(true);
	});

	it("rejects testnet transparent addresses", () => {
		// zcash/librustzcash components/zcash_address/src/encoding.rs `transparent` test vector
		// (testnet P2PKH / P2SH prefixes are not accepted; we only support mainnet)
		expect(
			validateAddress("tm9iMLAuYMzJ6jtFLcA7rzUmfreGuKvr7Ma", Chains.Zcash),
		).toBe(false);
		expect(
			validateAddress("t26YoyZ1iPgiMEWL4zGUm74eVWfhyDMXzY2", Chains.Zcash),
		).toBe(false);
	});

	it("rejects a transparent address with a broken checksum", () => {
		expect(
			validateAddress("t1qtQeatPXvvHZ492A5qjxnfgEoRJNNMPmF", Chains.Zcash),
		).toBe(false);
	});

	it("accepts a valid TEX address", () => {
		// zcash/librustzcash components/zcash_address/src/encoding.rs `tex` test vector
		expect(
			validateAddress(
				"tex1s2rt77ggv6q989lr49rkgzmh5slsksa9khdgte",
				Chains.Zcash,
			),
		).toBe(true);
	});

	it("rejects a testnet TEX address", () => {
		// zcash/librustzcash components/zcash_address/src/encoding.rs `tex_testnet` test vector
		expect(
			validateAddress(
				"textest1qyqszqgpqyqszqgpqyqszqgpqyqszqgpfcjgfy",
				Chains.Zcash,
			),
		).toBe(false);
	});

	it("accepts a UA containing an orchard receiver", () => {
		expect(validateAddress(uaOrchardOnly, Chains.Zcash)).toBe(true);
		expect(validateAddress(uaSaplingOrchard, Chains.Zcash)).toBe(true);
		expect(validateAddress(uaP2pkhSaplingOrchard, Chains.Zcash)).toBe(true);
		expect(validateAddress(uaRealOrchardOnly, Chains.Zcash)).toBe(true);
	});

	it("accepts a UA containing a transparent receiver alongside sapling", () => {
		expect(validateAddress(uaP2pkhSapling, Chains.Zcash)).toBe(true);
		expect(validateAddress(uaP2shSapling, Chains.Zcash)).toBe(true);
	});

	it("rejects a UA that only contains a sapling receiver", () => {
		expect(validateAddress(uaSaplingOnly, Chains.Zcash)).toBe(false);
	});

	it("rejects a transparent address with invalid characters", () => {
		expect(validateAddress(invalidTransparentAddress, Chains.Zcash)).toBe(
			false,
		);
	});

	it("rejects a malformed UA string", () => {
		expect(
			validateAddress("u1r2VHBwC5eAnZB22YNFSJg8iFtWgoAEKW000", Chains.Zcash),
		).toBe(false);
	});

	describe("NU8 Revision 2 UAs (ZIP 316 zu/tu, ZIP 273 PQ receiver)", () => {
		// Synthetic UAs generated via ZIP 316 F4Jumble with deterministic receiver
		// bytes. The generator reproduces the Revision 0 vectors above byte-for-byte,
		// and every expectation below matches `zcash_address` 0.15.0-pre.1, which the
		// Zcash bridge contract parses with (Near-One/btc-bridge#119).
		const zuOrchard =
			"zu143q36sfejqytaeaewphc5x0vdtwtajtawzxdmfzpmcl3pcd9zmzs7ud4yd7vlgl2mkn5csurj2ylyf8xutdyy76kvmj5fecz3uuh3vu6";
		const zuSaplingOrchard =
			"zu1hkdrsgpn4f4yxj3q8907atl4hn2gjt9l5xp70cyvxdhyqp7e7enkpr3u0r4jsy5e0kyy3vydh473an7k4725tyt5pwhk3jpla8p9m70ydnzkuhrzsjf3la0ga8fh6yjg67s950t7wk5kyufhvh3st9va2lleltfu6qt7djcy5uyssqcy";
		const zuSaplingOnly =
			"zu18tefs7jjs40lcddl80jat4zpw8dqv26y957lnt9zch8k94key5tjp0ulma977xfuyrw87r2tjj858hwnyjfn8flcs53c2ndcvqmhqrxq";
		const zuP2pkhOrchard =
			"zu1vyqquduu4xdqcptenz2u0c74mpqjgvyqpun9q8aqmhpat8zmpg63ppepn4ayxr8h7r0t3yupult2zwtczzncmxg8plua2znuv6pvzw86xats558v05ql6ar8uhwtwh2t5vnfcttxfwp";
		const zuOrchardPq =
			"zu1yhd4sn68ff8644ez4c2wvut3h7xum3gu3dk8snd0uzctzyqhlwfzt0tltncrrhfv6re675rnyl2lk8dc0kylqa5s9s0aaeqtrme69mkx3ztajha4npcr2ezjcq02clnqem2kmuhfl0w4glp3ng50k7ys2g3uh6w9";
		const tuP2pkhOrchard =
			"tu1qlrte68lk9tf60d8kffn0dxxz6mh7zeax0mq8fpvhjy2y8myw59nnd32ewyxjveccs4sxe4c3n8spjjm60d54hkyv6kfap5al7st07zklclm8wnntztx59j63g4fmxczktg0uxpctfh";
		const tuP2shSapling =
			"tu1mf7fnq4jwspz6azm5ax868cj24yqndmp394kd9567yx493v68ll7p20guwxrtvz0ltwhk79m6u8ar37f47x4dsgdyj3n8j8gajmr4nhd45cxmtj0kdyka7rpj52f079s5dfl2lkcsfj";
		const tuPqOnly =
			"tu17k48fu5cpct628q6kaszsr98kj6cleqw29z5t99mr6mylmh893rwh2nwzxqj6axeuj73hn078aw35zxt35ysh2qu";
		const tuOrchardPq =
			"tu1882rpxhd2hxrnq75xd3sdqr998seeagse2pjrm59cdkz4spmkw8s2acmu65sj3gslhc99ughu49ye9nxpwxc90yla3px9r04h9ch693pckwh982sjp67ynqhv6qcq97eex85lpt8gkdljkl84fe6atellupxlnhs";
		const tuP2pkhPq =
			"tu1pfssgdsn4rdexe6tvuw6xdj0f9hfjypmj0ah57fqfmfp3knxex2ex2zpl7tkww3tpkjteacnmmg6mz00rmn6y5em3x5t0c46caym8na689eese3weg35v5ze7rq";
		const tuSaplingPq =
			"tu1vfc2xccg7g9xyapquaetjshzefa5yw2xffg3y5ltutaq0erjfgda72q0f238zf562fvuycmy3md56xvrler8aux7qgkq4fqhhv47guwmqgyz8ve8dh2566kud8mxg8lc247gge6etlrwa09u0euvknt4cs72edcc";
		const tuPqBadLength =
			"tu1gtedxfwqpfqjjsck3hs6a6qthvlm40nzx54qa4qw9dx2t5sync5s4nnqqz0ayswvs4lmtywgprqukmdw8c2qx4";
		const tuP2pkhOnly =
			"tu1udjsdl3ksf0wphrkgpvp7qack2x5j9v0yf9ezvynp8ppq26ns7frx6uvgjqu6n8d04a";
		const uP2pkhOnly =
			"u1mqfuqtdpqg73wvm88k9k07t58l70cfcmnplg0yknfrk7ehfx2q0ehj50ga2u6jd8qlh";
		const uOrchardPq =
			"u1enmsx6zggzkvc3mev3hvzzlq09q9emgs6fcr7fhcl42vted57ewc746kh8vvhyn2h8gnvfxene8h08cszkkul6f49edu4st4z9es49hhf9g4wxmauenxpen6399lylawm906adz5qhk5zmf9uun50mg0eutgd3jc";
		const uPqOnly =
			"u12yhaz6ld8xrntsx92lrz2gnhvsdf9fv7v32dzdd6cqtg7ynxzsgcs9eedn4wexjh5kf509q28lps3v87nvck2ukj";
		// P2PKH + unknown receiver at typecode 0x100 (past the 0xC0–0xFC metadata range).
		const uP2pkhUnknownHighTypecode =
			"u1yh5l7su9hyspdpcam4wkn7rttrj5mk3c2ngs6ralz8dqtzwafuu53tph9zfw6epcwxp2sdzq7m0wv36n8s3srxq7pz";
		// P2PKH + SHOULD-understand metadata item at typecode 0xC0.
		const uP2pkhMetadata =
			"u15nykwf78ef9xcd6j2rk0dvqk850u65wn2de5nkf32tlfq2s5t0fjnf0j7wl9t4su78vuyfnd7v6gax56s2vr7s";
		// bech32m HRP "tu", but the jumbled padding still says "u".
		const tuWithRev0Padding =
			"tu1h8l2zjdmjrzp777zc0wf7t5vrhzv35jgj6zds0sc0jz0kafu3fgckslvcwhknugta7v3fh89gkl7lys32kmx3tjq27ja3m6wyq08966r";

		it("accepts zu and tu UAs with an orchard or transparent receiver", () => {
			expect(validateAddress(zuOrchard, Chains.Zcash)).toBe(true);
			expect(validateAddress(zuSaplingOrchard, Chains.Zcash)).toBe(true);
			expect(validateAddress(tuP2pkhOrchard, Chains.Zcash)).toBe(true);
			expect(validateAddress(tuP2shSapling, Chains.Zcash)).toBe(true);
			expect(validateAddress(tuP2pkhOnly, Chains.Zcash)).toBe(true);
		});

		it("rejects a u UA that only contains transparent receivers", () => {
			expect(validateAddress(uP2pkhOnly, Chains.Zcash)).toBe(false);
			expect(validateAddress(uPqOnly, Chains.Zcash)).toBe(false);
			expect(validateAddress(uP2pkhMetadata, Chains.Zcash)).toBe(false);
		});

		it("counts an unknown receiver above the metadata range as shielded in a u UA", () => {
			expect(validateAddress(uP2pkhUnknownHighTypecode, Chains.Zcash)).toBe(
				true,
			);
		});

		it("rejects a zu UA that only contains a sapling receiver", () => {
			expect(validateAddress(zuSaplingOnly, Chains.Zcash)).toBe(false);
		});

		it("rejects a zu UA that contains a transparent receiver", () => {
			expect(validateAddress(zuP2pkhOrchard, Chains.Zcash)).toBe(false);
		});

		it("accepts a post-quantum receiver in tu, or beside orchard in u", () => {
			expect(validateAddress(tuPqOnly, Chains.Zcash)).toBe(true);
			expect(validateAddress(tuOrchardPq, Chains.Zcash)).toBe(true);
			expect(validateAddress(uOrchardPq, Chains.Zcash)).toBe(true);
		});

		it("rejects a post-quantum receiver combined with transparent or sapling receivers", () => {
			expect(validateAddress(tuP2pkhPq, Chains.Zcash)).toBe(false);
			expect(validateAddress(tuSaplingPq, Chains.Zcash)).toBe(false);
		});

		it("rejects a post-quantum receiver in a zu UA", () => {
			expect(validateAddress(zuOrchardPq, Chains.Zcash)).toBe(false);
		});

		it("rejects a post-quantum receiver with a non-33-byte payload", () => {
			expect(validateAddress(tuPqBadLength, Chains.Zcash)).toBe(false);
		});

		it("rejects a UA whose padding does not match its HRP", () => {
			expect(validateAddress(tuWithRev0Padding, Chains.Zcash)).toBe(false);
		});

		it("rejects testnet UAs", () => {
			expect(
				validateAddress(
					"utest1zjr72wvmtu56qed2yha6c2eum6m636xk77t7e3j96tzqx4wzkyppnfzh9snvwazrt32t4gg9m8q2xp2fvlkmswc5a74rxvt9vgh8m7pw",
					Chains.Zcash,
				),
			).toBe(false);
			expect(
				validateAddress(
					"zutest1as23ed9xjzf2k0vxthv5lhzgts76dz5lek0z77s90l5axqjerqsj49cuqc953dzkuxa7sf96qx90nmf4duad03fcdlp6t60el5zef9yj",
					Chains.Zcash,
				),
			).toBe(false);
			expect(
				validateAddress(
					"tutest1ud5w9np0pu8dy3xm206ptp2tj4rhgzel4s9r0ftydlp4vz8r4pfwy8qxcvc688jv3lsvmd84sv2kjq5q5d26u02lq2nfqwjv45pymrgh",
					Chains.Zcash,
				),
			).toBe(false);
		});
	});
});

describe("validateLitecoinAddress()", () => {
	it("accepts a valid address", () => {
		const list = [
			// P2PKH (L..., ver 0x30)
			"LUbHk3E8DHKuK93GxCEDebdekFhnNeA2f3",
			"LMxq3bAp4GnvtNGkRAk4WDXxzmo4XYJBJE",
			"LKg2WbxN9zfbbNA5QhC2cy8srRtDhib5fi",
			// P2SH (M..., ver 0x32)
			"MJ2K9cQSJC16gzDFxd7y1MKVGzqfRqeRbK",
			"MUuUxKakzP9Rp9rqUVNPXev2zVarzobvPs",
			"MWnym2ixwoqPEWvihrCUT8HHPZbmfK6fbM",
			// P2SH legacy (3..., ver 0x05)
			"3GoitrULXWigQqj4fV6FMVqtz8mru5auYh",
			"3LraWBGhsShDCuhiR7i6S5mbbw3GMe56Y4",
			"3F7DULAQbem9nPL8w6wmHoa7CA5annzy4a",
			// SegWit v0 P2WPKH (ltc1q..., Bech32)
			"ltc1q238uqdd9fpzqyp6erun8gfj7q8a8dq9h97nkc3",
			// SegWit v0 P2WSH (ltc1q..., Bech32)
			"ltc1q3s2ujuag0k7k6cy6kflapq6acsuug4t8k3pq5dzps7c9p7uq5t7ss8xhgy",
			// Taproot v1 (ltc1p..., Bech32m)
			"ltc1pjjlh0qyqyeyel5qxny8rw76w8exsx6g7yndj2gnsgu4w3f385rhqyt98uk",
		];

		for (const address of list) {
			expect(validateLitecoinAddress(address)).toBe(true);
		}
	});

	it("rejects invalid", () => {
		const list = [
			// Base58: bad checksum
			"LUbHk3E8DHKuK93GxCEDebdekFhnNeA2f1",
			"MJ2K9cQSJC16gzDFxd7y1MKVGzqfRqeRb1",
			"3GoitrULXWigQqj4fV6FMVqtz8mru5auY1",
			// Base58: wrong prefix for LTC
			"1LbHk3E8DHKuK93GxCEDebdekFhnNeA2f3",
			"2Mxq3bAp4GnvtNGkRAk4WDXxzmo4XYJBJE",
			// Bech32: bad checksum
			"ltc1q238uqdd9fpzqyp6erun8gfj7q8a8dq9h97nkcq",
			// Bech32: wrong HRP
			"bc1q238uqdd9fpzqyp6erun8gfj7q8a8dq9h97nkc3",
			// Bech32: mixed case
			"ltc1q238uqdd9fpzqyp6erun8gfj7q8a8dq9h97nKC3",
		];

		for (const address of list) {
			expect(validateLitecoinAddress(address)).toBe(false);
		}
	});
});

describe("validateBchAddress()", () => {
	it("accepts valid addresses", () => {
		const list = [
			// Legacy P2PKH (1...)
			"1BpEi6DfDAUFd7GtittLSdBeYJvcoaVggu",
			"1KXrWXciRDZUpQwQmuM1DbwsKDLYAYsVLR",
			// Legacy P2SH (3...)
			"3CWFddi6m4ndiGyKqzYvsFYagqDLPVMTzC",
			"3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy",
			// CashAddr P2PKH (q...) - 160-bit hash, 42 chars
			"qpm2qsznhks23z7629mms6s4cwef74vcwvy22gdx6a",
			"bitcoincash:qpm2qsznhks23z7629mms6s4cwef74vcwvy22gdx6a",
			"qp3wjpa3tjlj042z2wv7hahsldgwhwy0rq9sywjpyy",
			// CashAddr P2SH (p...) - 160-bit hash, 42 chars
			"pp8skudq3x5hzw8ew7vzsw8tn4k8wxsqsv0lt0mf3g",
			"bitcoincash:pp8skudq3x5hzw8ew7vzsw8tn4k8wxsqsv0lt0mf3g",
			// CashAddr 256-bit hash (61 chars) - from official spec test vectors
			"qvch8mmxy0rtfrlarg7ucrxxfzds5pamg73h7370aa87d80gyhqxq5nlegake",
			"bitcoincash:qvch8mmxy0rtfrlarg7ucrxxfzds5pamg73h7370aa87d80gyhqxq5nlegake",
		];

		for (const address of list) {
			expect(validateBchAddress(address)).toBe(true);
		}
	});

	it("rejects invalid addresses", () => {
		const list = [
			// Invalid checksum
			"qpm2qsznhks23z7629mms6s4cwef74vcwvy22gdx6b",
			// Wrong prefix
			"bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq",
			// Invalid characters
			"qpm2qsznhks23z7629mms6s4cwef74vcwvy22gdx1a",
			// Wrong length (too short)
			"qpm2qsznhks23z7629mms6s4cwef74vcw",
			// Wrong length (62 chars - invalid, should be 42 or 61)
			"qvch8mmxy0rtfrlarg7ucrxxfzds5pamg73h7370aa87d80gyhqxq5nlegakex",
			// Invalid legacy address
			"1BpEi6DfDAUFd7GtittLSdBeYJvcoaVgg0",
		];

		for (const address of list) {
			expect(validateBchAddress(address)).toBe(false);
		}
	});
});

describe("validateDashAddress()", () => {
	it("accepts valid P2PKH addresses", () => {
		const list = [
			"Xk1J41RT1znfZmzeHrFYrD8mDcLVu9DPrq",
			"XygRgBo2MMeG8EaQXjHTYCmmowt7wTcCRJ",
			"XmzJZQ5tib4NUwqXDH2fAg6jXUkYo4Gwmd",
			"XnT33zjrFKjt3ymfyQZs2FPiKNer3WVj14",
			"XeBi9qNEnHLyMNesvkDBbTPRJBKYQiMWdt",
			"XagqqFetxiDb9wbartKDrXgnqLah6SqX2S",
		];

		for (const address of list) {
			expect(validateDashAddress(address)).toBe(true);
		}
	});

	it("accepts valid P2SH addresses", () => {
		const list = [
			"7cD5qePDe8PikPdWJS7aPfRbzvtnyTSiaM",
			"7oGTTChaRZoo5t5jXMJskDrsqMiq6bZfn7",
			"7Tr5zsk9axYPBHSxH4cf8WdGq8vwS56S5J",
		];

		for (const address of list) {
			expect(validateDashAddress(address)).toBe(true);
		}
	});

	it("rejects addresses with bad checksum", () => {
		// Changed last character
		expect(validateDashAddress("XygRgBo2MMeG8EaQXjHTYCmmowt7wTcCRK")).toBe(
			false,
		);
		expect(validateDashAddress("7cD5qePDe8PikPdWJS7aPfRbzvtnyTSiaN")).toBe(
			false,
		);
	});

	it("rejects addresses with wrong version byte", () => {
		// Bitcoin P2PKH (version 0x00)
		expect(validateDashAddress("1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2")).toBe(
			false,
		);
		// Litecoin P2PKH (version 0x30)
		expect(validateDashAddress("LUbHk3E8DHKuK93GxCEDebdekFhnNeA2f3")).toBe(
			false,
		);
	});

	it("rejects invalid strings", () => {
		expect(validateDashAddress("")).toBe(false);
		expect(validateDashAddress("not-a-dash-address")).toBe(false);
		expect(validateDashAddress("X")).toBe(false);
		expect(validateDashAddress("7")).toBe(false);
	});

	it("rejects testnet addresses", () => {
		// Testnet P2PKH (version 0x8c, starts with y)
		expect(validateDashAddress("yNPbcFfabtNmmxKhmGhv49pJEFByBEiYGN")).toBe(
			false,
		);
	});
});

describe("validateQuantusAddress", () => {
	it("accepts mainnet SS58 addresses (prefix 189)", () => {
		expect(
			validateQuantusAddress(
				"qzk1Nxai3dZD9Cn5kwGcgL6mKxsfxwqdis7kDQJ52aJS2vSn7",
			),
		).toBe(true);
		expect(
			validateQuantusAddress(
				"qzjcT4MHLaDERXkDgKzuTw9pucQ39N5xV7jPAocpYbV98Uuug",
			),
		).toBe(true);
	});

	it("rejects addresses with bad checksum", () => {
		// Last character changed
		expect(
			validateQuantusAddress(
				"qzk1Nxai3dZD9Cn5kwGcgL6mKxsfxwqdis7kDQJ52aJS2vSn8",
			),
		).toBe(false);
	});

	it("rejects SS58 addresses of other networks", () => {
		expect(
			validateQuantusAddress("1ADRXEpxCcHPze36zV1imej5DNcGZ8puqopyUhbppXyGuhP"),
		).toBe(false);
	});

	it("rejects invalid strings", () => {
		expect(validateQuantusAddress("")).toBe(false);
		expect(validateQuantusAddress("not-a-quantus-address")).toBe(false);
		expect(validateQuantusAddress("qz")).toBe(false);
	});

	it("routes Qtc chain to Quantus validation", () => {
		expect(
			validateAddress(
				"qzk1Nxai3dZD9Cn5kwGcgL6mKxsfxwqdis7kDQJ52aJS2vSn7",
				Chains.Qtc,
			),
		).toBe(true);
	});
});

// Routing parameter suffixes are from 0xMiden/protocol docs (address/mod.rs).
// The account id is a real testnet address re-encoded with the mainnet HRP
// (the id in the docs example has an invalid version).
describe("validateMidenAddress", () => {
	const accountId = bech32m.encodeFromBytes(
		"mm",
		bech32m.decodeToBytes("mtst1aqu036cju6kddyfsvhpk3had7y7ck8sy").bytes,
	);
	const withBasicWalletParams = `${accountId}_qruqqypuyph`;
	const withEncryptionKey = `${accountId}_qruqqqgqjmsgjsh3687mt2w0qtqunxt3th442j48qwdnezl0fv6qm3x9c8zqsv7pku`;
	// account id bytes without the address type byte
	const idBytes = bech32m.decodeToBytes(accountId).bytes.slice(1);

	it("accepts account id, with and without routing parameters", () => {
		for (const address of [
			accountId,
			withBasicWalletParams,
			withEncryptionKey,
		]) {
			expect(validateAddress(address, Chains.Miden)).toBe(true);
		}
	});

	it("accepts uppercase address", () => {
		expect(validateAddress(accountId.toUpperCase(), Chains.Miden)).toBe(true);
	});

	it("rejects hex account ids, even valid ones", () => {
		expect(
			validateAddress("0x4cbdcaffe75f0a317482224dae6436", Chains.Miden),
		).toBe(false);
	});

	it("rejects broken checksums in account id and routing parameters", () => {
		expect(validateAddress(accountId.slice(1), Chains.Miden)).toBe(false);
		expect(
			validateAddress(accountId.slice(0, 7) + accountId.slice(8), Chains.Miden),
		).toBe(false);
		expect(validateAddress(`${accountId}_qruqqypuyq`, Chains.Miden)).toBe(
			false,
		);
	});

	it("rejects trailing or repeated separator", () => {
		expect(validateAddress(`${accountId}_`, Chains.Miden)).toBe(false);
		expect(
			validateAddress(`${withBasicWalletParams}_qruqqypuyph`, Chains.Miden),
		).toBe(false);
	});

	it("rejects unknown address type", () => {
		expect(
			validateAddress(
				bech32m.encodeFromBytes("mm", Uint8Array.of(250)),
				Chains.Miden,
			),
		).toBe(false);
	});

	it("rejects plain bech32 checksum", () => {
		expect(
			validateAddress(
				bech32.encodeFromBytes("mm", Uint8Array.of(232, ...idBytes)),
				Chains.Miden,
			),
		).toBe(false);
	});

	it("rejects wrong data length", () => {
		expect(
			validateAddress(
				bech32m.encodeFromBytes("mm", Uint8Array.of(232, ...idBytes, 5)),
				Chains.Miden,
			),
		).toBe(false);
	});

	it("rejects invalid account id: unknown version, suffix MSB set, prefix outside field", () => {
		const encode = (patch: (id: Uint8Array) => void) => {
			const id = Uint8Array.from(idBytes);
			patch(id);
			return bech32m.encodeFromBytes("mm", Uint8Array.of(232, ...id));
		};

		expect(
			validateAddress(
				encode((id) => {
					id[7] = (id[7] ?? 0) & 0xf0;
				}),
				Chains.Miden,
			),
		).toBe(false);
		expect(
			validateAddress(
				encode((id) => {
					id[8] = (id[8] ?? 0) | 0x80;
				}),
				Chains.Miden,
			),
		).toBe(false);
		expect(
			validateAddress(
				encode((id) => {
					id.set([0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01]);
				}),
				Chains.Miden,
			),
		).toBe(false);
	});

	it("rejects other networks and empty input", () => {
		expect(
			validateAddress(
				bech32m.encodeFromBytes("mtst", Uint8Array.of(232, ...idBytes)),
				Chains.Miden,
			),
		).toBe(false);
		expect(validateAddress("", Chains.Miden)).toBe(false);
	});
});

describe("validatePearlAddress", () => {
	// Mainnet P2TR vector from pearl-research-labs/pearl node/btcutil/address_test.go
	const p2tr =
		"prl1paardr2nczq0rx5rqpfwnvpzm497zvux64y0f7wjgcs7xuuuh2nnqksluzv";
	// Same 32-byte program encoded as witness v2 (P2MR, BIP360)
	const p2mr =
		"prl1zaardr2nczq0rx5rqpfwnvpzm497zvux64y0f7wjgcs7xuuuh2nnq7dxnv8";

	it.each([
		["P2TR", p2tr],
		["P2MR", p2mr],
		["uppercase P2TR", p2tr.toUpperCase()],
	])("accepts %s addresses", (_, address) => {
		expect(validatePearlAddress(address)).toBe(true);
	});

	it.each([
		// Rejected by pearld itself (address_test.go)
		["segwit v0 P2WPKH", "prl1qw508d6qejxtdg4y5r3zarvary0c5xw7k34d768"],
		[
			"segwit v0 P2WSH",
			"prl1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3qew38es",
		],
		[
			"unsupported witness version",
			"prl1sqqqsyqcyq5rqwzqfpg9scrgwpugpzysnfw2xws",
		],
		["too short taproot program", "prl1pqypqxrhwktn"],
		["20-byte P2MR program", "prl1zaardr2nczq0rx5rqpfwnvpzm497zvux6aj24gy"],
		[
			"P2MR with bech32 instead of bech32m checksum",
			"prl1zaardr2nczq0rx5rqpfwnvpzm497zvux64y0f7wjgcs7xuuuh2nnqt3klf9",
		],
		[
			"testnet P2MR",
			"tprl1zaardr2nczq0rx5rqpfwnvpzm497zvux64y0f7wjgcs7xuuuh2nnq4zzdnj",
		],
		[
			"bitcoin P2TR with the same program",
			"bc1paardr2nczq0rx5rqpfwnvpzm497zvux64y0f7wjgcs7xuuuh2nnqwr2d5c",
		],
		["mixed case", `${p2tr.slice(0, 10).toUpperCase()}${p2tr.slice(10)}`],
		["garbage", "not-a-pearl-address"],
	])("rejects %s", (_, address) => {
		expect(validatePearlAddress(address)).toBe(false);
	});

	it("routes Pearl chain to Pearl validation", () => {
		expect(validateAddress(p2mr, Chains.Prl)).toBe(true);
		expect(validateAddress(p2tr, Chains.Bitcoin)).toBe(false);
	});
});
