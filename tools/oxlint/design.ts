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
		messages: { token: "Use a shared theme token for {{property}}." },
	},
	create(context) {
		return {
			Property(node) {
				if (node.key.type !== "Identifier" || node.value.type !== "Literal") {
					return;
				}
				const property = node.key.name;
				if (!/^(?:color|backgroundColor|borderColor|fontFamily|fontSize)$/.test(property)) {
					return;
				}
				const value = String(node.value.value);
				if (!/^(var\(|inherit$|transparent$|currentColor$|unset$)/.test(value)) {
					context.report({ node, messageId: "token", data: { property } });
				}
			},
		};
	},
});
export default eslintCompatPlugin({
	meta: { name: "design" },
	rules: { "shared-controls": sharedControls, "theme-values": themeValues },
});
