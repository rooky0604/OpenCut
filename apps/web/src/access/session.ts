import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Discord-gated access to the whole site.
 * Enabled when DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET and DISCORD_GUILD_ID are set.
 */
export const ACCESS_COOKIE = "oc_access";
export const STATE_COOKIE = "oc_access_state";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export function getDiscordConfig() {
	const clientId = process.env.DISCORD_CLIENT_ID;
	const clientSecret = process.env.DISCORD_CLIENT_SECRET;
	const guildId = process.env.DISCORD_GUILD_ID;
	if (!clientId || !clientSecret || !guildId) return null;
	const roleIds = (process.env.DISCORD_ROLE_IDS ?? "")
		.split(",")
		.map((id) => id.trim())
		.filter(Boolean);
	const siteUrl = (
		process.env.SITE_URL ??
		process.env.NEXT_PUBLIC_SITE_URL ??
		"http://localhost:3000"
	).replace(/\/$/, "");
	return {
		clientId,
		clientSecret,
		guildId,
		roleIds,
		redirectUri: `${siteUrl}/access/callback`,
	};
}

function getSecret(): string {
	return process.env.BETTER_AUTH_SECRET ?? "";
}

function sign(payload: string): string {
	return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function createSessionToken(userId: string): string {
	const expires = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
	const payload = `${userId}.${expires}`;
	return `${payload}.${sign(payload)}`;
}

export function isValidSessionToken(token: string | undefined): boolean {
	if (!token) return false;
	const parts = token.split(".");
	if (parts.length !== 3) return false;
	const [userId, expires, signature] = parts;
	if (Number(expires) * 1000 < Date.now()) return false;
	const expected = Buffer.from(sign(`${userId}.${expires}`));
	const actual = Buffer.from(signature);
	return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** Only allow same-site relative paths as post-login redirect targets. */
export function sanitizeNextPath(next: string | null | undefined): string {
	if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
	return next;
}
