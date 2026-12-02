/** Self-contained HTML for the access gate pages (no app layout or client JS). */
function escapeHtml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

/** Logo shown on the login page: ACCESS_LOGO_URL (e.g. the redirection site's logo) or OpenCut's. */
function getLogoUrl(): string {
	const url = process.env.ACCESS_LOGO_URL?.trim();
	return url && /^https?:\/\//i.test(url) ? url : "/logos/opencut/symbol-light.svg";
}

const DISCORD_ICON = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>`;

export function renderAccessPage({
	title,
	message,
	isError = false,
	buttonHref,
	buttonLabel = "Se connecter avec Discord",
	status = 200,
}: {
	title: string;
	message: string;
	isError?: boolean;
	buttonHref?: string;
	buttonLabel?: string;
	status?: number;
}): Response {
	const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(title)} · OpenCut</title>
<link rel="icon" href="/favicon.ico">
<style>
	*{box-sizing:border-box}
	body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;
		font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
		background:radial-gradient(circle at 50% 0%,#1d1d22 0%,#0b0b0d 60%);color:#f4f4f5}
	.card{width:100%;max-width:400px;padding:40px 32px;border-radius:20px;text-align:center;
		background:rgba(24,24,27,.85);border:1px solid #27272a;box-shadow:0 20px 60px rgba(0,0,0,.45)}
	.logo{width:72px;height:72px;margin:0 auto 20px;display:block;object-fit:contain;border-radius:16px}
	h1{font-size:22px;font-weight:600;margin:0 0 8px}
	p{margin:0;color:#a1a1aa;font-size:15px;line-height:1.5}
	.error{margin-top:20px;padding:12px 14px;border-radius:12px;font-size:14px;line-height:1.45;
		background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.35);color:#fca5a5}
	.btn{margin-top:28px;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;
		padding:13px 18px;border-radius:12px;background:#5865F2;color:#fff;font-weight:600;font-size:15px;
		text-decoration:none;transition:background .15s,transform .15s}
	.btn:hover{background:#4752c4}
	.btn:active{transform:scale(.98)}
	.btn:focus-visible{outline:2px solid #fff;outline-offset:3px}
	.hint{margin-top:20px;font-size:13px;color:#71717a}
</style>
</head>
<body>
<main class="card">
	<img class="logo" src="${escapeHtml(getLogoUrl())}" alt="">
	<h1>${escapeHtml(title)}</h1>
	<p>Accès réservé aux modérateurs de rooky-tv.</p>
	${isError ? `<div class="error" role="alert">${escapeHtml(message)}</div>` : `<p style="margin-top:8px">${escapeHtml(message)}</p>`}
	${buttonHref ? `<a class="btn" href="${escapeHtml(buttonHref)}">${DISCORD_ICON}<span>${escapeHtml(buttonLabel)}</span></a>` : ""}
	<p class="hint">Connexion via bot.rooky.fr</p>
</main>
</body>
</html>`;
	return new Response(html, {
		status,
		headers: {
			"content-type": "text/html; charset=utf-8",
			"cache-control": "no-store",
		},
	});
}
