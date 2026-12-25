import { Dialog } from "@base-ui/react/dialog";
import type { ReactNode } from "react";
import { CloseButton } from "./index";
import "./dialog.css";

export interface ResponsiveDialogProps {
	id?: string;
	title: string;
	heading?: ReactNode;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	children: ReactNode;
	initialFocus?: Dialog.Popup.Props["initialFocus"];
	finalFocus?: Dialog.Popup.Props["finalFocus"];
	className?: string;
}
export function ResponsiveDialog({
	id,
	title,
	heading,
	children,
	open,
	onOpenChange,
	initialFocus,
	finalFocus,
	className,
}: ResponsiveDialogProps) {
	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Backdrop className="ui-backdrop" />
				<Dialog.Popup
					id={id}
					className={["ui-dialog", className].filter(Boolean).join(" ")}
					initialFocus={initialFocus}
					finalFocus={finalFocus}
				>
					<div className="dialog-bar">
						<Dialog.Title hidden={heading !== undefined}>{title}</Dialog.Title>
						{heading}
						<CloseButton label="Close dialog" onClick={() => onOpenChange(false)} />
					</div>
					<div className="dialog-content">{children}</div>
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
