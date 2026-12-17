/**
 * Zcash Unified Address (ZIP 316) validation.
 *
 * Reference implementation used to cross-check this code:
 *   - crate:  `zcash_address`  https://crates.io/crates/zcash_address
 *   - crate:  `f4jumble`       https://crates.io/crates/f4jumble
 *   - source: https://github.com/zcash/librustzcash/tree/main/components/zcash_address
 *             https://github.com/zcash/librustzcash/tree/main/components/f4jumble
 *
 * Spec: https://zips.z.cash/zip-0316
 */

import { blake2b } from "@noble/hashes/blake2";
import { bech32m } from "@scure/base";

// ZIP 316 mainnet HRPs. Revision 0 uses "u"; Revision 2 (NU8) splits UAs into
// "zu" (shielded-only, MUST NOT contain transparent items) and "tu"
// (transparent-enabled).
const ZCASH_UA_MAINNET_HRP = {
	REVISION_0: "u",
	REVISION_2_SHIELDED: "zu",
	REVISION_2_TRANSPARENT: "tu",
} as const;

type ZcashUaMainnetHrp =
	(typeof ZCASH_UA_MAINNET_HRP)[keyof typeof ZCASH_UA_MAINNET_HRP];

const ZCASH_UA_MAINNET_HRPS: readonly string[] =
	Object.values(ZCASH_UA_MAINNET_HRP);

function isZcashUaMainnetHrp(prefix: string): prefix is ZcashUaMainnetHrp {
	return ZCASH_UA_MAINNET_HRPS.includes(prefix);
}

// ZIP 316: padding is the HRP followed by zero bytes up to 16 bytes.
const PADDING_LEN = 16;

// ZIP 316 F4Jumble parameters.
// Matches f4jumble 0.1.2: `VALID_LENGTH: RangeInclusive<usize> = 38..=4194368`
// https://github.com/zcash/librustzcash/blob/main/components/f4jumble/src/lib.rs
const F4_MIN_LEN = 38;
const F4_MAX_LEN = 4194368;
const F4_BLAKE2B_LEN = 64; // ℓ_H — BLAKE2b output size in bytes

// 13-byte ASCII personalization prefixes; the remaining 3 bytes encode round `i` and block `j`.
// See H_PERS! / G_PERS! macros in librustzcash/components/f4jumble/src/lib.rs.
const G_PREFIX = asciiBytes("UA_F4Jumble_G");
const H_PREFIX = asciiBytes("UA_F4Jumble_H");

const RECEIVER_TYPECODE = {
	P2PKH: 0x00,
	P2SH: 0x01,
	SAPLING: 0x02,
	ORCHARD: 0x03,
	// ZIP 273 (NU8): post-quantum pay-to-script-hash, format 0. Data is a
	// 1-byte scheme followed by a 32-byte commitment. Counts as transparent.
	PQ_P2SH: 0x04,
} as const;

const TRANSPARENT_TYPECODES: readonly number[] = [
	RECEIVER_TYPECODE.P2PKH,
	RECEIVER_TYPECODE.P2SH,
	RECEIVER_TYPECODE.PQ_P2SH,
];

// ZIP 316: typecodes 0xC0 to 0xFC inclusive are Metadata Items, not
// receivers. Typecodes from 0xFD onward are unknown receivers again.
const METADATA_TYPECODE_MIN = 0xc0;
const METADATA_TYPECODE_MAX = 0xfc;

// ZIP 316: "The values of the typecode and length fields MUST be less than
// or equal to 0x2000000."
const MAX_TYPECODE_OR_LENGTH = 0x2000000;

// ZIP 316 Typecode Registry: typecodes 0xE0 to 0xFC inclusive are
// "MUST-understand" Metadata. A Consumer that does not recognise a Typecode
// in this range MUST regard the entire UA as unsupported. We don't
// implement any Metadata Item (e.g. Address Expiry Height/Time), so any
// item in this range makes the address invalid for our purposes.
const MUST_UNDERSTAND_METADATA_MIN = 0xe0;
const MUST_UNDERSTAND_METADATA_MAX = 0xfc;

// Canonical receiver payload lengths for known typecodes. Unknown typecodes
// outside the MUST-understand range are tolerated with arbitrary lengths for
// forward compatibility, matching `Typecode::Unknown` handling in
// librustzcash/components/zcash_address.
const KNOWN_RECEIVER_LENGTH: Record<number, number> = {
	[RECEIVER_TYPECODE.P2PKH]: 20,
	[RECEIVER_TYPECODE.P2SH]: 20,
	[RECEIVER_TYPECODE.SAPLING]: 43,
	[RECEIVER_TYPECODE.ORCHARD]: 43,
	[RECEIVER_TYPECODE.PQ_P2SH]: 33,
};

/**
 * Validates a mainnet Zcash Unified Address (ZIP 316 Revision 0 "u", or
 * Revision 2 "zu" / "tu") and requires that it contains at least one Orchard,
 * P2PKH, P2SH, or post-quantum P2SH (ZIP 273) receiver. Sapling-only UAs are
 * rejected.
 *
 * The parse pipeline (bech32m → F4Jumble⁻¹ → padding check → receiver list)
 * mirrors `Encoding::parse_items` in
 * https://github.com/zcash/librustzcash/blob/main/components/zcash_address/src/kind/unified.rs
 * Receiver rules follow `zcash_address` 0.15.0-pre.1, the version the Zcash
 * bridge contract parses addresses with (Near-One/btc-bridge#119).
 */
export function validateZcashUnifiedAddress(address: string): boolean {
	try {
		const decoded = bech32m.decodeToBytes(address);
		const hrp = decoded.prefix;
		if (!isZcashUaMainnetHrp(hrp)) return false;

		const payload = decoded.bytes;
		if (payload.length < F4_MIN_LEN || payload.length > F4_MAX_LEN) {
			return false;
		}

		const unjumbled = f4JumbleInverse(payload);

		if (unjumbled.length <= PADDING_LEN) return false;
		const paddingStart = unjumbled.length - PADDING_LEN;

		for (let i = 0; i < PADDING_LEN; i++) {
			const expected = i < hrp.length ? hrp.charCodeAt(i) : 0;
			if (unjumbled[paddingStart + i] !== expected) return false;
		}

		let offset = 0;
		let lastTypecode = -1;
		let hasPayableReceiver = false;
		let hasP2pkh = false;
		let hasP2sh = false;
		let hasSapling = false;
		let hasOrchard = false;
		let hasPqP2sh = false;
		// Unknown receiver typecodes count as shielded, as in `zcash_address`.
		let hasNonTransparentReceiver = false;

		while (offset < paddingStart) {
			const typeRead = readCompactSize(unjumbled, offset, paddingStart);
			if (typeRead === null) return false;
			const typecode = typeRead.value;
			offset = typeRead.next;

			if (typecode > MAX_TYPECODE_OR_LENGTH) return false;

			// ZIP 316: typecodes must be strictly ascending (this also rejects duplicates).
			if (typecode <= lastTypecode) return false;
			lastTypecode = typecode;

			const lenRead = readCompactSize(unjumbled, offset, paddingStart);
			if (lenRead === null) return false;
			const len = lenRead.value;
			offset = lenRead.next;

			if (len === 0 || len > MAX_TYPECODE_OR_LENGTH) return false;
			if (offset + len > paddingStart) return false;

			const expectedLen = KNOWN_RECEIVER_LENGTH[typecode];
			if (expectedLen !== undefined && len !== expectedLen) return false;

			if (
				expectedLen === undefined &&
				typecode >= MUST_UNDERSTAND_METADATA_MIN &&
				typecode <= MUST_UNDERSTAND_METADATA_MAX
			) {
				return false;
			}

			if (typecode === RECEIVER_TYPECODE.P2PKH) hasP2pkh = true;
			if (typecode === RECEIVER_TYPECODE.P2SH) hasP2sh = true;
			if (typecode === RECEIVER_TYPECODE.SAPLING) hasSapling = true;
			if (typecode === RECEIVER_TYPECODE.ORCHARD) hasOrchard = true;
			if (typecode === RECEIVER_TYPECODE.PQ_P2SH) hasPqP2sh = true;
			const isMetadata =
				typecode >= METADATA_TYPECODE_MIN && typecode <= METADATA_TYPECODE_MAX;
			if (!isMetadata && !TRANSPARENT_TYPECODES.includes(typecode)) {
				hasNonTransparentReceiver = true;
			}
			if (
				typecode === RECEIVER_TYPECODE.P2PKH ||
				typecode === RECEIVER_TYPECODE.P2SH ||
				typecode === RECEIVER_TYPECODE.ORCHARD ||
				typecode === RECEIVER_TYPECODE.PQ_P2SH
			) {
				hasPayableReceiver = true;
			}

			offset += len;
		}

		if (offset !== paddingStart) return false;

		// ZIP 316: a UA MUST NOT include both P2SH and P2PKH receivers.
		if (hasP2pkh && hasP2sh) return false;

		// ZIP 316 Revision 2: a "zu" UA MUST NOT contain any transparent items.
		if (
			hrp === ZCASH_UA_MAINNET_HRP.REVISION_2_SHIELDED &&
			(hasP2pkh || hasP2sh || hasPqP2sh)
		) {
			return false;
		}

		// ZIP 273: the PQ receiver MUST NOT be combined with P2PKH, P2SH, or
		// Sapling receivers. Uniqueness is already guaranteed by the strictly
		// ascending typecode check.
		if (hasPqP2sh && (hasP2pkh || hasP2sh || hasSapling)) return false;

		if (hrp === ZCASH_UA_MAINNET_HRP.REVISION_0) {
			// ZIP 316 Revision 0: a UA MUST contain at least one shielded receiver.
			if (!hasNonTransparentReceiver) return false;
			// ZIP 273: Orchard is the only shielded receiver allowed beside a PQ
			// one, so a Revision 0 UA with a PQ receiver must hold Orchard.
			if (hasPqP2sh && !hasOrchard) return false;
		}

		return hasPayableReceiver;
	} catch {
		return false;
	}
}

/**
 * Bitcoin-style CompactSize decoder, canonical form only.
 * Reference: `CompactSize::read` in
 * https://github.com/zcash/librustzcash/blob/main/components/zcash_encoding/src/lib.rs
 */
function readCompactSize(
	buf: Uint8Array,
	offset: number,
	end: number,
): { value: number; next: number } | null {
	if (offset >= end) return null;
	const first = buf[offset];
	if (first === undefined) return null;
	if (first < 0xfd) return { value: first, next: offset + 1 };
	if (first === 0xfd) {
		if (offset + 3 > end) return null;
		const b1 = buf[offset + 1];
		const b2 = buf[offset + 2];
		if (b1 === undefined || b2 === undefined) return null;
		const value = b1 | (b2 << 8);
		if (value < 0xfd) return null;
		return { value, next: offset + 3 };
	}
	if (first === 0xfe) {
		if (offset + 5 > end) return null;
		const b1 = buf[offset + 1];
		const b2 = buf[offset + 2];
		const b3 = buf[offset + 3];
		const b4 = buf[offset + 4];
		if (
			b1 === undefined ||
			b2 === undefined ||
			b3 === undefined ||
			b4 === undefined
		) {
			return null;
		}
		const value = (b1 | (b2 << 8) | (b3 << 16) | (b4 << 24)) >>> 0;
		if (value <= 0xffff) return null;
		return { value, next: offset + 5 };
	}
	// 0xff would require an 8-byte value; no legitimate receiver field is that large.
	return null;
}

/**
 * Inverse of ZIP 316 F4Jumble: a 4-round unkeyed Feistel over BLAKE2b.
 * Forward:  x = b ⊕ G_0(a);  y = a ⊕ H_0(x);  d = x ⊕ G_1(y);  c = y ⊕ H_1(d)
 * Inverse undoes each XOR in reverse order.
 *
 * Reference: `State::apply_f4jumble_inv` in
 * https://github.com/zcash/librustzcash/blob/main/components/f4jumble/src/lib.rs
 */
function f4JumbleInverse(msg: Uint8Array): Uint8Array {
	const len = msg.length;
	// ℓ_L = min(ℓ_H, floor(ℓ_M / 2))
	const lLen = Math.min(F4_BLAKE2B_LEN, Math.floor(len / 2));
	const rLen = len - lLen;

	const left = msg.slice(0, lLen); // starts as c
	const right = msg.slice(lLen); // starts as d

	xorInto(left, hI(1, right, lLen)); // left := y
	xorInto(right, gI(1, left, rLen)); // right := x
	xorInto(left, hI(0, right, lLen)); // left := a
	xorInto(right, gI(0, left, rLen)); // right := b

	const out = new Uint8Array(len);
	out.set(left, 0);
	out.set(right, lLen);
	return out;
}

// H_i(u) = BLAKE2b-(8·ℓ_L)( personalization = "UA_F4Jumble_H" || [i, 0, 0], u )
// Reference: `State::h_round` in librustzcash/components/f4jumble/src/lib.rs
function hI(i: number, u: Uint8Array, lLen: number): Uint8Array {
	return blake2b(u, {
		personalization: buildPersonalization(H_PREFIX, i, 0),
		dkLen: lLen,
	});
}

// G_i(u) = first ℓ_R bytes of concat[ BLAKE2b-512(personalization=..._G || [i] || LE16(j), u) ]
// Reference: `State::g_round` in librustzcash/components/f4jumble/src/lib.rs
function gI(i: number, u: Uint8Array, rLen: number): Uint8Array {
	const chunks = Math.ceil(rLen / F4_BLAKE2B_LEN);
	const out = new Uint8Array(chunks * F4_BLAKE2B_LEN);
	for (let j = 0; j < chunks; j++) {
		const digest = blake2b(u, {
			personalization: buildPersonalization(G_PREFIX, i, j),
			dkLen: F4_BLAKE2B_LEN,
		});
		out.set(digest, j * F4_BLAKE2B_LEN);
	}
	return out.subarray(0, rLen);
}

function buildPersonalization(
	prefix: Uint8Array,
	i: number,
	j: number,
): Uint8Array {
	const p = new Uint8Array(16);
	p.set(prefix, 0);
	p[13] = i & 0xff;
	p[14] = j & 0xff;
	p[15] = (j >> 8) & 0xff;
	return p;
}

function asciiBytes(s: string): Uint8Array {
	const out = new Uint8Array(s.length);
	for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
	return out;
}

function xorInto(target: Uint8Array, other: Uint8Array): void {
	for (let i = 0; i < target.length; i++) {
		target[i] = (target[i] as number) ^ (other[i] as number);
	}
}
