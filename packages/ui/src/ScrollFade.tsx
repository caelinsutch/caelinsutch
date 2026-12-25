import { useRender } from "@base-ui/react/use-render";
import { useEffect, useRef } from "react";
import type { ComponentProps } from "react";
import { attachScrollFade } from "./scroll-fade";

export function ScrollFade({
	as = "div",
	fadeSize = 32,
	ref,
	...props
}: ComponentProps<"div"> & { as?: "div" | "nav"; fadeSize?: number }) {
	const element = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (element.current) {
			return attachScrollFade(element.current);
		}
	}, [as, fadeSize]);
	return useRender({
		defaultTagName: as,
		ref: [element, ref ?? null],
		props: { ...props, "data-scroll-fade": fadeSize },
	});
}
