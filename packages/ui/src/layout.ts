import type { LayoutRules } from "@caelinsutch/browser-tests/layout";
export { inspectLayout } from "@caelinsutch/browser-tests/layout";
export const planRules: LayoutRules = {
	contain: "card",
	tolerance: 0.01,
	names: { LABEL: "Price", SPAN: "Title", SMALL: "Description" },
	placement: [{ selector: '[role="radio"]', centerY: true, inset: "--spacing-4" }],
};
export const phoneRules: LayoutRules = {
	contain: "phone field",
	placement: [{ selector: '[role="combobox"]', centerY: true, inset: "--spacing-1" }],
};
