import grid from "@iconify-icons/ri/layout-grid-line";
import minus from "@iconify-icons/streamline/subtract-1";
import moon from "@iconify-icons/ri/moon-line";
import sun from "@iconify-icons/ri/sun-line";
import ruler from "@iconify-icons/ri/ruler-line";
import menu from "@iconify-icons/ri/menu-line";
import search from "@iconify-icons/ri/search-line";
import pause from "@iconify-icons/ri/pause-line";
import play from "@iconify-icons/ri/play-line";
import cycle from "@iconify-icons/ri/loop-left-line";
import fullscreen from "@iconify-icons/ri/fullscreen-line";
import camera from "@iconify-icons/ri/camera-line";
import storm from "@iconify-icons/ri/thunderstorms-line";
import rain from "@iconify-icons/ri/rainy-line";
import cloud from "@iconify-icons/ri/cloud-line";
import wind from "@iconify-icons/ri/windy-line";
import arrowUpRight from "@iconify-icons/ri/arrow-right-up-line";
import arrowDown from "@iconify-icons/ri/arrow-down-line";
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
export const Minus = glyph(minus);
export const Plus = glyph(plus);
export const ChevronDown = glyph(down);
export const ChevronLeft = glyph(left);
export const ChevronRight = glyph(right);
export const CircleCheck = glyph(success);
export const CircleAlert = glyph(error);
export const TriangleAlert = glyph(warning);
export const Info = glyph(info);

export const ArrowUpRight = glyph(arrowUpRight);
export const ArrowDown = glyph(arrowDown);
export const ArrowLeft = glyph(arrowLeft);
export const LinkedIn = glyph(linkedin);
export const XLogo = glyph(xLogo);
export const Wind = glyph(wind);
export const Cloud = glyph(cloud);
export const Rain = glyph(rain);
export const Storm = glyph(storm);
export const Camera = glyph(camera);
export const Fullscreen = glyph(fullscreen);
export const Cycle = glyph(cycle);
export const Play = glyph(play);
export const Pause = glyph(pause);
export const Search = glyph(search);
export const Menu = glyph(menu);
export const Ruler = glyph(ruler);
export const Sun = glyph(sun);
export const Moon = glyph(moon);

export const GridIcon = glyph(grid);
