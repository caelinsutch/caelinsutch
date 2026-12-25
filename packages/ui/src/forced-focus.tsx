import { useEffect, useRef } from "react";
import type { ReactElement, ReactNode } from "react";

const FOCUS_ATTR = "data-gallery-focus";
const FOCUSABLE = "input, button, select, textarea, a[href], [tabindex]:not([tabindex='-1'])";
const mirroredSheets = new WeakSet<CSSStyleSheet>();

type RuleParent = CSSStyleSheet | CSSGroupingRule | CSSStyleRule;

// Escaped colons belong to class names such as `.focus-visible\:outline-2`, not pseudo-classes.
function forcedText(cssText: string): string {
	return cssText
		.replaceAll(/(?<!\\):focus-within/g, `:is([${FOCUS_ATTR}],:has([${FOCUS_ATTR}]))`)
		.replaceAll(/(?<!\\):focus(?:-visible)?(?![-\w])/g, `[${FOCUS_ATTR}]`);
}

function mirrorRules(parent: RuleParent): void {
	for (let index = parent.cssRules.length - 1; index >= 0; index -= 1) {
		const rule = parent.cssRules[index];

		if (!rule) {
			continue;
		}

		if (rule instanceof CSSStyleRule && rule.selectorText.includes(":focus")) {
			try {
				parent.insertRule(forcedText(rule.cssText), index + 1);
			} catch (error) {
				console.warn(`Gallery focus mirror skipped "${rule.selectorText}"`, error);
			}
		}

		if (rule instanceof CSSGroupingRule || rule instanceof CSSStyleRule) {
			mirrorRules(rule);
		}
	}
}

// Browsers only paint :focus-visible on the one element that holds keyboard focus, so the
// gallery copies every focus rule onto a marker attribute to show several rings at once.
function mirrorFocusStyles(): void {
	for (const sheet of document.styleSheets) {
		if (mirroredSheets.has(sheet)) {
			continue;
		}
		mirroredSheets.add(sheet);
		mirrorRules(sheet);
	}
}

/** Shows the child's real keyboard focus styles without moving focus to it. */
export function ForcedFocus({ children }: { children: ReactNode }): ReactElement {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => {
		mirrorFocusStyles();
		const observer = new MutationObserver(mirrorFocusStyles);
		observer.observe(document.head, { childList: true, subtree: true, characterData: true });
		let target: Element | undefined;

		// Wait a frame: composite widgets (e.g. Base UI radios) assign their roving tabindex after mount.
		const frame = requestAnimationFrame(() => {
			// Skip visually hidden form inputs so the ring lands on the visible control.
			target = [...(ref.current?.querySelectorAll(FOCUSABLE) ?? [])].find((element) => {
				const { width, height } = element.getBoundingClientRect();

				return width > 2 && height > 2;
			});
			target?.setAttribute(FOCUS_ATTR, "");
		});

		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			target?.removeAttribute(FOCUS_ATTR);
		};
	}, []);

	return (
		<div ref={ref} className="contents">
			{children}
		</div>
	);
}
