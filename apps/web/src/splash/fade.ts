export function fadeIn(nodes: Array<HTMLElement>, done: () => void, rate = 1) {
	const mark = nodes[0];
	// Animate the homepage mark itself so the final frame needs no swap.
	const animations: Array<Animation> = [];
	const rect = mark.getBoundingClientRect();
	const dx = innerWidth / 2 - rect.left - rect.width / 2;
	const dy = innerHeight / 2 - rect.top - rect.height / 2;
	animations.push(
		mark.animate([{ opacity: 0 }, { opacity: 1 }], {
			duration: 160 * rate,
			easing: "ease-out",
		}),
		mark.animate(
			[{ transform: `translate3d(${dx}px,${dy}px,0) scale(1.8)` }, { transform: "none" }],
			{
				delay: 140 * rate,
				duration: 420 * rate,
				easing: "cubic-bezier(.32,0,.14,1)",
				fill: "backwards",
			},
		),
	);
	nodes.slice(1).forEach((node, index) => {
		const animation = node.animate(
			[
				{ opacity: 0, transform: "translateY(6px)" },
				{ opacity: 1, transform: "none" },
			],
			{
				delay: (400 + index * 30) * rate,
				duration: 200 * rate,
				easing: "ease-out",
				fill: "backwards",
			},
		);
		animations.push(animation);
		if (index === nodes.length - 2) {
			animation.onfinish = done;
		}
	});
	return animations;
}
