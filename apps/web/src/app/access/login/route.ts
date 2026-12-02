import { randomBytes } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import {
	STATE_COOKIE,
	getDiscordConfig,
	sanitizeNextPath,
} from "@/access/session";

export function GET(request: NextRequest) {
	const config = getDiscordConfig();
	if (!config) return NextResponse.redirect(new URL("/", request.url));

	const next = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
	const state = randomBytes(16).toString("hex");

	const authorizeUrl = new URL("https://discord.com/oauth2/authorize");
	authorizeUrl.searchParams.set("client_id", config.clientId);
	authorizeUrl.searchParams.set("response_type", "code");
	authorizeUrl.searchParams.set("redirect_uri", config.redirectUri);
	authorizeUrl.searchParams.set("scope", "identify guilds guilds.members.read");
	authorizeUrl.searchParams.set("state", state);
	authorizeUrl.searchParams.set("prompt", "none");

	const response = NextResponse.redirect(authorizeUrl);
	response.cookies.set(STATE_COOKIE, `${state}|${next}`, {
		httpOnly: true,
		secure: config.redirectUri.startsWith("https://"),
		sameSite: "lax",
		path: "/access",
		maxAge: 600,
	});
	return response;
}
