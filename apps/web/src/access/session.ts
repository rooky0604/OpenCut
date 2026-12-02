import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Site access reserved to rooky-tv moderators (or higher).
 * Login with Discord (same application as the bot), then bot.rooky.fr decides.
 * Variables: DISCORD_CLIENT_ID, DISCORD_OAUTH_CLIENT_SECRET, DISCORD_OWNER_ID (same as
 * the bot), ROOKY_API_KEY (key for the bot.rooky.fr /api/v1/access API),
 * ROOKY_API_URL (default https://bot.rooky.fr), ROOKY_MIN_ROLE (default moderator).
 */
export const ACCESS_COOKIE = "oc_access";
export const STATE_COOKIE = "oc_access_state";
export const SESSION_TTL_SECONDS = 60 * 60 * 24;

/** Public base URL of the site (route handlers behind a proxy only see the internal host). */
export function getSiteUrl(): string {
	return (
		process.env.SITE_URL ||
		process.env.NEXT_PUBLIC_SITE_URL ||
		"http://localhost:3000"
	).replace(/\/$/, "");
}

export function getDiscordConfig() {
	const clientId = process.env.DISCORD_CLIENT_ID;
	const clientSecret = process.env.DISCORD_OAUTH_CLIENT_SECRET;
	const apiKey = process.env.ROOKY_API_KEY;
	if (!clientId || !clientSecret || !apiKey) return null;
	const ownerIds = (process.env.DISCORD_OWNER_ID ?? "")
		.split(",")
		.map((id) => id.trim())
		.filter(Boolean);
	const siteUrl = getSiteUrl();
	const apiUrl = (process.env.ROOKY_API_URL || "https://bot.rooky.fr").replace(
		/\/$/,
		"",
	);
	const minRole = process.env.ROOKY_MIN_ROLE || "moderator";
	return {
		clientId,
		clientSecret,
		apiKey,
		apiUrl,
		minRole,
		ownerIds,
		redirectUri: `${siteUrl}/access/callback`,
	};
}

function getSecret(): string {
	return process.env.BETTER_AUTH_SECRET || process.env.ROOKY_API_KEY || "";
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
