const dialog = document.querySelector("dialog");
const concepts = [
	[
		"High Rise",
		"Tilt the laptop to swing a crane. Tap the trackpad to drop a block. Every tilt also shifts the tower below, so the last few floors are a balancing act.",
	],
	[
		"Snow Globe",
		"Gently move your laptop to stir up snow over a miniature railway. Shade the light sensor and the windows of the train glow as it rounds the bend.",
	],
	[
		"Theremin",
		"Move your hand over the light sensor to bend a note with your shadow. Press into the trackpad to bring the volume up.",
	],
];
document.querySelectorAll("button[data-project]").forEach((button) => {
	button.onclick = () => {
		const [title, copy] = concepts[button.dataset.project];
		dialog.dataset.project = button.dataset.project;
		dialog.querySelector("a").hidden = button.dataset.project !== "2";
		dialog.querySelector("h2").textContent = title;
		dialog.querySelector("p").textContent = copy;
		dialog.showModal();
	};
});
dialog.querySelector("button").onclick = () => dialog.close();
function show() {
	dialog.close();
	const id = ["identity", "about", "notes"].includes(location.hash.slice(1))
		? location.hash.slice(1)
		: "work";
	document.querySelectorAll("section").forEach((page) => (page.hidden = page.id !== id));
	document
		.querySelectorAll("nav a")
		.forEach((a) =>
			a.hash === "#" + id
				? a.setAttribute("aria-current", "page")
				: a.removeAttribute("aria-current"),
		);
	scrollTo(0, 0);
}
window.onhashchange = show;
show();
