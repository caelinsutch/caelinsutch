export const iconSizes = {
	mark: 12,
	compact: 14,
	inline: 16,
	action: 20,
	status: 24,
	feature: 40,
} as const;
export type IconSize = keyof typeof iconSizes;
