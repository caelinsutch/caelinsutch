import { Preview } from "./Preview";
import { useState } from "react";
import { Button, Switch } from "./index";
import { ResponsiveDialog } from "./ResponsiveDialog";
export default function ModalEntry() {
	const [showLabel, setShowLabel] = useState(true);
	const [active, setActive] = useState<number | null>(null);
	return (
		<Preview
			controls={
				<div className="options preview-controls">
					<Switch label="Header label" checked={showLabel} onChange={setShowLabel} />
				</div>
			}
		>
			{["Open dialog", "Open tall dialog", "Open notice"].map((label, i) => (
				<div key={label}>
					<Button aria-haspopup="dialog" onClick={() => setActive(i)}>
						{label}
					</Button>
					<ResponsiveDialog
						className="example-dialog"
						title={i === 2 ? "Notice" : "Create a shared workspace"}
						heading={showLabel ? undefined : null}
						open={active === i}
						onOpenChange={(open) => setActive(open ? i : null)}
					>
						<p>Invite teammates by email and choose what they can edit.</p>
						{i === 1 && Array.from({ length: 24 }, (_, n) => <p key={n}>Team member {n + 1}</p>)}
						<Button onClick={() => setActive(null)}>Close</Button>
					</ResponsiveDialog>
				</div>
			))}
		</Preview>
	);
}
