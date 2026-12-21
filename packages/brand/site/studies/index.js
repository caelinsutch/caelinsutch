const series = [
	"Modern Play",
	"I like making software you can almost feel. Here, a drawing and a physical object meet right where the action happens.",
	[
		"High Rise",
		"A sketched hand sets down a wooden block. Two little ink marks tell you how close the whole thing is to falling.",
	],
	[
		"Snow Globe",
		"The miniature train breaks out of the glass and keeps going on tracks drawn in pen.",
	],
	[
		"Theremin",
		"A hand pinches a sound wave as if it were a piece of rubber. I’d let the curve follow your fingers.",
	],
];
const directions = [
	"Three takes on balance",
	"Each cover starts with the same question. What’s keeping that tower up?",
	[
		"The Toy Shelf",
		"Make the object feel real enough to pick up. Draw the person playing with it in a few loose strokes. Start here for project covers.",
	],
	[
		"Working Drawings",
		"Draw the mechanism and render just the part that moves. Use this in Notes to explain the trick behind an experiment.",
	],
	[
		"Sight Gags",
		"Cut up a photograph, add an impossible material and give it legs. Save the strangest jokes for posters and release announcements.",
	],
];
const gags = [
	"Sight Gags · Red study",
	"Start with a photograph. Give it one ridiculous red prop. Draw just enough to make the two get along.",
	["High Rise", "The foundation has decided to make a run for it."],
	["Snow Globe", "I knit the train a hat. Left a hole for the chimney."],
	["Theremin", "An ear punches a sound wave. The notes get closer together."],
];
function render() {
	const gag = location.hash === "#gags";
	const alt = location.hash === "#directions";
	const [title, copy, ...items] = gag ? gags : alt ? directions : series;
	document.querySelector("main").innerHTML =
		`<img width="1536" height="1024" style="height:auto" src="${gag ? "gags" : alt ? "routes" : "projects"}.png" alt="${items.map((i) => i[0]).join(", ")} from left to right"><h1>${title}</h1><p>${copy}</p><section>${items.map(([name, text]) => `<article><h2>${name}</h2><p>${text}</p></article>`).join("")}</section>`;
	document
		.querySelectorAll("nav a")
		.forEach((a, i) =>
			i === (gag ? 0 : alt ? 2 : 1)
				? a.setAttribute("aria-current", "page")
				: a.removeAttribute("aria-current"),
		);
	scrollTo(0, 0);
}
onhashchange = render;
render();
