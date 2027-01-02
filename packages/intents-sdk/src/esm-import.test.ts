// biome-ignore-all lint/style/noRestrictedGlobals: process is available in Node.js test runtime
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);

async function runNodeEsm(script: string): Promise<string> {
	const { stdout } = await execFileAsync(
		process.execPath,
		["--input-type=module", "-e", script],
		{ encoding: "utf8" },
	);
	return stdout.trim();
}

describe("Node.js ESM entry points", () => {
	it("loads @defuse-protocol/intents-sdk and round-trips VersionedNonceBuilder in native ESM", async () => {
		const entryUrl = new URL("../dist/index.js", import.meta.url).href;
		const output = await runNodeEsm(`
			import { VersionedNonceBuilder } from ${JSON.stringify(entryUrl)};
			const salt = Uint8Array.from([1, 2, 3, 4]);
			const deadline = new Date(1_700_000_000_000);
			const randomBytes = new Uint8Array(15).fill(7);
			const encoded = VersionedNonceBuilder.encodeNonce(salt, deadline, randomBytes);
			const decoded = VersionedNonceBuilder.decodeNonce(encoded);
			process.stdout.write(JSON.stringify({
				version: decoded.version,
				salt: decoded.value.salt,
				deadline: decoded.value.inner.deadline.toString(),
			}));
		`);

		expect(JSON.parse(output)).toEqual({
			version: 0,
			salt: [1, 2, 3, 4],
			deadline: (BigInt(1_700_000_000_000) * 1_000_000n).toString(),
		});
	}, 30_000);

	it("loads @defuse-protocol/intents-sdk/omni-bridge in native ESM", async () => {
		const entryUrl = new URL(
			"../dist/src/bridges/omni-bridge/omni-withdraw-params.js",
			import.meta.url,
		).href;
		const output = await runNodeEsm(`
			const mod = await import(${JSON.stringify(entryUrl)});
			process.stdout.write(String(Object.keys(mod).length));
		`);

		expect(Number(output)).toBeGreaterThan(0);
	}, 30_000);
});
