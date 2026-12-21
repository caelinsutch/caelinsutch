import { icons } from "@iconify-json/streamline-flex";

export const catalog = Object.entries(icons.icons)
	.filter(([name]) => !name.startsWith("passport-"))
	.map(([name, data]) => ({
		name,
		data: { width: icons.width, height: icons.height, ...data },
	}));
