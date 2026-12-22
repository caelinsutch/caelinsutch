import { Button } from "@caelinsutch/ui";

export function FingerControls() {
	return (
		<>
			<Button size="compact" variant="secondary" id="reset">
				Reset
			</Button>
			<Button
				size="compact"
				nativeButton={false}
				render={<a href="/experiments/Finger-People.zip" download />}
			>
				Download for Mac
			</Button>
		</>
	);
}
