import arrowUpRight from "@iconify-icons/ri/arrow-right-up-line";
import arrowLeft from "@iconify-icons/ri/arrow-left-line";
import linkedin from "@iconify-icons/ri/linkedin-box-fill";
import xLogo from "@iconify-icons/ri/twitter-x-fill";
import { Icon } from "@iconify/react";
import type { IconifyIcon } from "@iconify/react";
import type { ComponentProps } from "react";
import check from "@iconify-icons/streamline/check";
import close from "@iconify-icons/ri/close-line";
import plus from "@iconify-icons/streamline/add-1";
import down from "@iconify-icons/streamline/interface-arrows-button-down-arrow-down-keyboard";
import left from "@iconify-icons/streamline/interface-arrows-button-left-arrow-keyboard-left";
import right from "@iconify-icons/streamline/interface-arrows-button-right-arrow-right-keyboard";
import success from "@iconify-icons/streamline-flex/check-square";
import warning from "@iconify-icons/streamline-flex/warning-diamond";
import error from "@iconify-icons/streamline-flex/warning-diamond-solid";
import info from "@iconify-icons/streamline-flex/information-circle";

function glyph(icon: IconifyIcon) {
	return function Glyph({
		size = 20,
		...props
	}: Omit<ComponentProps<typeof Icon>, "icon"> & { size?: number }) {
		return <Icon icon={icon} width={size} height={size} aria-hidden {...props} />;
	};
}

export const Check = glyph(check);
export const Close = glyph(close);
export const Plus = glyph(plus);
export const ChevronDown = glyph(down);
export const ChevronLeft = glyph(left);
export const ChevronRight = glyph(right);
export const CircleCheck = glyph(success);
export const CircleAlert = glyph(error);
export const TriangleAlert = glyph(warning);
export const Info = glyph(info);

export const ArrowUpRight = glyph(arrowUpRight);
export const ArrowLeft = glyph(arrowLeft);
export const LinkedIn = glyph(linkedin);
export const XLogo = glyph(xLogo);
