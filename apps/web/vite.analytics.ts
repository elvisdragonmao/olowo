import type { HtmlTagDescriptor, Plugin } from "vite";

export function analytics(env: Record<string, string>): Plugin {
	const tags: HtmlTagDescriptor[] = [];
	const configuredUrl = env.VITE_ANALYTICS_SCRIPT_URL?.trim();
	const websiteId = env.VITE_UMAMI_WEBSITE_ID?.trim();
	const domains = env.VITE_UMAMI_DOMAINS?.trim();

	if (configuredUrl) {
		const url = new URL(configuredUrl);
		if (url.protocol !== "https:" || url.username || url.password) {
			throw new Error("VITE_ANALYTICS_SCRIPT_URL must be an HTTPS URL without credentials");
		}
		const attrs: HtmlTagDescriptor["attrs"] = { src: url.href, defer: true };
		if (websiteId) {
			attrs["data-website-id"] = websiteId;
			attrs["data-exclude-search"] = "true";
			attrs["data-exclude-hash"] = "true";
			attrs["data-do-not-track"] = "true";
			if (domains) attrs["data-domains"] = domains;
		}
		tags.push({ tag: "script", attrs, injectTo: "head" });
	}

	const measurementId = env.VITE_GA_MEASUREMENT_ID?.trim();
	if (measurementId) {
		if (!/^G-[A-Z0-9]+$/.test(measurementId)) {
			throw new Error("VITE_GA_MEASUREMENT_ID must be a Google Analytics 4 measurement ID");
		}
		tags.push(
			{
				tag: "script",
				injectTo: "head",
				children: `window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
gtag("js", new Date());
gtag("config", ${JSON.stringify(measurementId)}, {
	page_location: window.location.origin + window.location.pathname,
	allow_google_signals: false
});`
			},
			{ tag: "script", attrs: { src: `https://www.googletagmanager.com/gtag/js?id=${measurementId}`, defer: true }, injectTo: "head" }
		);
	}

	return {
		name: "optional-analytics",
		transformIndexHtml: () => tags
	};
}
