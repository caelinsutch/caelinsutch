import { artwork, iconGlyph, iconLibrary, iconMessage } from "./icons.ts";
import { tokenIssue } from "./tokens.ts";
import { defineRule, eslintCompatPlugin } from "@oxlint/plugins";

const controls = new Set(["button", "select", "input", "textarea"]);
const sharedControls = defineRule({
	meta: {
		type: "problem",
		schema: [],
		messages: { control: "Use a control from @caelinsutch/ui instead of a native {{name}}." },
	},
	create(context) {
		if (!context.filename.includes("/apps/")) {
			return {};
		}
		return {
			JSXOpeningElement(node) {
				if (node.name.type === "JSXIdentifier" && controls.has(node.name.name)) {
					context.report({ node, messageId: "control", data: { name: node.name.name } });
				}
			},
			ImportDeclaration(node) {
				if (node.source.value.startsWith("@base-ui/")) {
					context.report({ node, messageId: "control", data: { name: "Base UI primitive" } });
				}
			},
		};
	},
});
const themeValues = defineRule({
	meta: {
		type: "problem",
		schema: [],
		messages: { token: "Use a {{kind}} for {{property}}." },
	},
	create(context) {
		return {
			Property(node) {
				let owner = node;
				let property = "";
				// StyleX nests conditional values under pseudo-classes and media queries.
				while (true) {
					const key = owner.key;
					property =
						key.type === "Identifier" ? key.name : key.type === "Literal" ? String(key.value) : "";
					if (!/^(?:default$|[:@])/.test(property)) {
						break;
					}
					const parent = owner.parent?.parent;
					if (parent?.type !== "Property") {
						return;
					}
					owner = parent;
				}
				const value = node.value;
				let raw;
				if (value.type === "Literal") {
					raw = value.value;
				} else if (
					value.type === "UnaryExpression" &&
					value.operator === "-" &&
					value.argument.type === "Literal" &&
					typeof value.argument.value === "number"
				) {
					raw = -value.argument.value;
				} else if (value.type === "TemplateLiteral") {
					raw = value.quasis.map((part) => part.value.raw).join(" ");
				}
				if (typeof raw !== "string" && typeof raw !== "number") {
					return;
				}
				const kind = tokenIssue(property, raw);
				if (kind) {
					context.report({ node, messageId: "token", data: { property, kind } });
				}
			},
		};
	},
});
const sharedIcons = defineRule({
	meta: { type: "problem", schema: [], messages: { icon: iconMessage } },
	create(context) {
		const file = context.filename;
		if (
			!/\/(?:apps\/[^/]+|packages\/ui)\/src\//.test(file) ||
			file.endsWith("/packages/ui/src/streamline.tsx")
		) {
			return {};
		}
		return {
			JSXOpeningElement(node) {
				if (node.name.type !== "JSXIdentifier" || node.name.name !== "svg") {
					return;
				}
				const marked = node.attributes.some(
					(attr) =>
						attr.type === "JSXAttribute" &&
						attr.name.name === "data-artwork" &&
						attr.value?.type === "Literal" &&
						typeof attr.value.value === "string" &&
						artwork.test(attr.value.value),
				);
				if (!marked) {
					context.report({ node, messageId: "icon" });
				}
			},
			JSXText(node) {
				if (iconGlyph(node.value)) {
					context.report({ node, messageId: "icon" });
				}
			},
			Literal(node) {
				if (typeof node.value !== "string") {
					return;
				}
				const owner = node.parent;
				if (
					owner.type === "ImportDeclaration" ||
					owner.type === "ImportExpression" ||
					owner.type === "ExportAllDeclaration" ||
					owner.type === "ExportNamedDeclaration" ||
					(owner.type === "CallExpression" &&
						owner.callee.type === "Identifier" &&
						owner.callee.name === "require")
				) {
					if (
						iconLibrary.test(node.value) &&
						!(
							file.endsWith("/packages/ui/src/catalog.ts") &&
							node.value.startsWith("@iconify-json/")
						)
					) {
						context.report({ node, messageId: "icon" });
					}
					return;
				}
				if (
					owner.type === "Property" &&
					owner.value === node &&
					(owner.key.type === "Identifier"
						? owner.key.name === "content"
						: owner.key.type === "Literal" && owner.key.value === "content") &&
					iconGlyph(node.value.replaceAll(/^["']|["']$/g, ""))
				) {
					context.report({ node, messageId: "icon" });
				}
				if (!iconGlyph(node.value)) {
					return;
				}
				// Include conditional children such as {hasMore && "…"} without matching labels or prose.
				let parent = node.parent;
				while (parent.type === "LogicalExpression" || parent.type === "ConditionalExpression") {
					parent = parent.parent;
				}
				if (parent.type === "JSXExpressionContainer" && parent.parent.type !== "JSXAttribute") {
					context.report({ node, messageId: "icon" });
				}
			},
		};
	},
});
export default eslintCompatPlugin({
	meta: { name: "design" },
	rules: {
		"shared-icons": sharedIcons,
		"shared-controls": sharedControls,
		"theme-values": themeValues,
	},
});
