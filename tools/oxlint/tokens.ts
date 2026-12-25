/// <reference types="node" />
import { readFileSync } from "node:fs";

const theme = readFileSync(new URL("../../packages/ui/src/theme.css", import.meta.url), "utf8");
function names(css: string) {
	return new Set(Array.from(css.matchAll(/(--[\w-]+)\s*:/g), (match) => match[1]));
}
const tokens = names(theme);
const palette = names(
	theme.slice(theme.indexOf("/* ---- Primitives."), theme.indexOf("/* ---- Semantic: Light.")),
);
const reserved =
	/^--(?:spacing|space|radius|duration|ease|interactive|status|background|surface|text|border|shadow|font|inspection|leading|tracking|weight|accent|swatch|halo|backdrop|button)-/;
const references = /var\(\s*(--[\w-]+)\s*[,)]/g;
const literalColor =
	/#[a-f\d]{3,8}\b|\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color|color-mix)\(|(?<![\w-])(?:black|white|red|blue|gray|grey|gold|orange|purple|pink|green|yellow|navy|teal|silver|lime|tomato|rebeccapurple)(?![\w-])/i;
const spacing =
	/^(?:(?:scroll-)?(?:padding|margin)(?:-[a-z-]+)?|(?:row-|column-)?gap|border(?:-[a-z]+)*-radius)$/;
const timing = /^(?:transition|animation)(?:-(?:duration|delay|timing-function))?$/;
const color =
	/^(?:.*color|background(?:-image)?|(?:box|text)-shadow|outline|border(?:-(?:top|bottom|left|right|inline|block))?|fill|stroke|filter|--.*)$/;
const positiveLength = /(?<![\w.])(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|pt)\b/gi;
const duration = /(?<![\w.])(?:\d+(?:\.\d+)?|\.\d+)(?:ms|s)\b/gi;
function hasSize(value: string, units: RegExp) {
	return Array.from(value.matchAll(units)).some(([size]) => Number.parseFloat(size) !== 0);
}
export function tokenIssue(property: string, raw: string | number) {
	const prop = property.replaceAll(/[A-Z]/g, (c) => "-" + c.toLowerCase());
	const value = String(raw).replaceAll(/url\([^)]*\)/gi, "");
	for (const [, token] of value.matchAll(references)) {
		if (palette.has(token)) {
			return "semantic color token";
		}
		if (reserved.test(token) && !tokens.has(token)) {
			return "defined theme token (unknown " + token + ")";
		}
	}
	if (
		/^(?:color|background-color|border-color|outline-color)$/.test(prop) &&
		/^[a-z]+$/i.test(value) &&
		!/^(?:inherit|transparent|currentcolor|unset|initial|revert|auto)$/i.test(value)
	) {
		return "shared color token";
	}
	if (
		(color.test(prop) || /^(?:mask|background|border|outline|text-decoration)-/.test(prop)) &&
		literalColor.test(value)
	) {
		return "shared color token";
	}
	if (
		/^(?:font-family|font-size)$/.test(prop) &&
		!/^(?:var\(|inherit$|unset$|[.\d]+em$)/.test(value)
	) {
		return "shared type ramp";
	}
	if (prop === "font" && hasSize(value, positiveLength)) {
		return "shared type ramp";
	}
	if (
		spacing.test(prop) &&
		((typeof raw === "number" && raw !== 0) || hasSize(value, positiveLength))
	) {
		return prop.endsWith("radius") ? "radius token" : "spacing token";
	}
	if (
		timing.test(prop) &&
		((typeof raw === "number" && raw !== 0) ||
			hasSize(value, duration) ||
			/cubic-bezier\(/.test(value))
	) {
		return "motion token";
	}
	return null;
}
