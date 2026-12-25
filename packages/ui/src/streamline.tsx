import more from "@iconify-icons/ri/more-fill";
import layers from "@iconify-icons/streamline-flex/layers-1";
import flower from "@iconify-icons/streamline-flex/flower";
import landscape from "@iconify-icons/streamline-flex/landscape-2";
import grid from "@iconify-icons/ri/layout-grid-line";
import minus from "@iconify-icons/streamline/subtract-1";
import moon from "@iconify-icons/ri/moon-line";
import sun from "@iconify-icons/ri/sun-line";
import ruler from "@iconify-icons/ri/ruler-line";
import menu from "@iconify-icons/ri/menu-line";
import search from "@iconify-icons/ri/search-line";
import arrowUp from "@iconify-icons/ri/arrow-up-line";
import checkLine from "@iconify-icons/ri/check-line";
import riDown from "@iconify-icons/ri/arrow-down-s-line";
import riRight from "@iconify-icons/ri/arrow-right-s-line";
import riLeft from "@iconify-icons/ri/arrow-left-s-line";
import riAdd from "@iconify-icons/ri/add-line";
import sliders from "@iconify-icons/ri/equalizer-line";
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

import { iconSizes } from "./icon-sizes";
import type { IconSize } from "./icon-sizes";
export { iconSizes, type IconSize };

function glyph(icon: IconifyIcon, defaultSize: IconSize = "action") {
	return function Glyph({
		size = defaultSize,
		...props
	}: Omit<ComponentProps<typeof Icon>, "icon" | "width" | "height" | "size"> & {
		size?: IconSize;
	}) {
		return (
			<Icon icon={icon} width={iconSizes[size]} height={iconSizes[size]} aria-hidden {...props} />
		);
	};
}

export const Check = glyph(check);
export const Close = glyph(close);
export const Minus = glyph(minus);
export const Plus = glyph(plus);
export const ChevronDown = glyph(down, "compact");
export const ChevronLeft = glyph(left, "compact");
export const ChevronRight = glyph(right, "compact");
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
export const More = glyph(more);
export const Layers = glyph(layers);
export const Flower = glyph(flower);
export const Landscape = glyph(landscape);
export const Sliders = glyph(sliders);
export const AddLine = glyph(riAdd);
export const LeftLine = glyph(riLeft);
export const RightLine = glyph(riRight);
export const DownLine = glyph(riDown);
export const CheckLine = glyph(checkLine);
export const ArrowUp = glyph(arrowUp);
