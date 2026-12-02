import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Site access through rooky-tv single sign-on (same flow as the redirection
 * sites' "Accès modo"): /access/login sends the visitor to
 * <ROOKY_URL>/sso?app=<ROOKY_APP>&state=..., bot.rooky.fr logs them in with
 * Discord, checks their role and comes back to /access/callback with a token
 * signed with the app key (ROOKY_API_KEY, declared in EXTERNAL_APPS there).
 */
export const ACCESS_COOKIE = "oc_access";
export const STATE_COOKIE = "oc_access_state";
/** Set on logout: the next sign-in asks bot.rooky.fr to go through Discord again. */
export const REAUTH_COOKIE = "oc_access_reauth";
export const SESSION_TTL_SECONDS = 60 * 60 * 24;

/** Public base URL of the site (route handlers behind a proxy only see the internal host). */
export function getSiteUrl(): string {
	return (
		process.env.SITE_URL ||
		process.env.NEXT_PUBLIC_SITE_URL ||
		"http://localhost:3000"
	).replace(/\/$/, "");
}

export function getAccessConfig() {
	const apiKey = process.env.ROOKY_API_KEY;
	if (!apiKey || apiKey.length < 24) return null;
	return {
		apiKey,
		appName: process.env.ROOKY_APP || "opencut",
		rookyUrl: (process.env.ROOKY_URL || "https://bot.rooky.fr").replace(/\/$/, ""),
	};
}

function hmac(key: string, payload: string): string {
	return createHmac("sha256", key).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
	const bufA = Buffer.from(a);
	const bufB = Buffer.from(b);
	return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export interface SsoClaims {
	u: string;
	n?: string;
	r?: string;
	s: string;
	app: string;
	e: number;
}

/** Verify the token sent back by rooky-tv /sso (signature, app, state, expiry). */
export function verifySsoToken(
	token: string,
	expectedState: string,
): SsoClaims | null {
	const config = getAccessConfig();
	if (!config || !expectedState) return null;
	const [payload, signature] = token.split(".");
	if (!payload || !signature) return null;
	if (!safeEqual(signature, hmac(config.apiKey, payload))) return null;
	let claims: SsoClaims;
	try {
		claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
	} catch {
		return null;
	}
	if (
		!claims ||
		claims.app !== config.appName ||
		!/^\d{5,25}$/.test(String(claims.u)) ||
		!safeEqual(String(claims.s ?? ""), expectedState) ||
		!(claims.e > Date.now())
	) {
		return null;
	}
	return claims;
}

/**
 * Signing key for session cookies. Mixes in the app key so sessions stay
 * unforgeable even if BETTER_AUTH_SECRET is left at its public default.
 */
function getSessionSecret(): string {
	return `session|${process.env.BETTER_AUTH_SECRET}|${process.env.ROOKY_API_KEY}`;
}

export function createSessionToken(userId: string): string {
	const expires = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
	const payload = `${userId}.${expires}`;
	return `${payload}.${hmac(getSessionSecret(), payload)}`;
}

export function isValidSessionToken(token: string | undefined): boolean {
	if (!token || !getAccessConfig()) return false;
	const parts = token.split(".");
	if (parts.length !== 3) return false;
	const [userId, expires, signature] = parts;
	if (Number(expires) * 1000 < Date.now()) return false;
	return safeEqual(signature, hmac(getSessionSecret(), `${userId}.${expires}`));
}

/** Only allow same-site relative paths as post-login redirect targets. */
export function sanitizeNextPath(next: string | null | undefined): string {
	if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
	return next;
}
