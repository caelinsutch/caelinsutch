import { createLeaderboardClient } from "@caelinsutch/arcade/client";

const scores = createLeaderboardClient(globalThis.SHORT_STACK_URL);
const dialog = document.querySelector("dialog");
const form = dialog.querySelector("form");
const initials = form.querySelector("input");
const rows = dialog.querySelector("#rows");
const notice = dialog.querySelector("#notice");
const summary = dialog.querySelector("#summary");
const count = (plates) => plates + " " + (plates === 1 ? "plate" : "plates");
let run;
let selected;

function render(records) {
	rows.replaceChildren();
	for (const record of records) {
		const row = document.createElement("div");
		row.className = record.id === selected ? "row mine" : "row";
		for (const value of [record.rank, record.name, count(record.plates)]) {
			const cell = document.createElement("span");
			cell.textContent = String(value);
			row.append(cell);
		}
		rows.append(row);
	}
	if (!records.length) {
		rows.textContent = "No scores yet. Be the first to stack a plate!";
	}
	rows.scrollTop = 0;
	rows.querySelector(".mine")?.scrollIntoView({ block: "nearest" });
}

async function load() {
	rows.textContent = "Loading scores…";
	try {
		render(await scores.loadScores());
	} catch {
		if (!scores.cachedScores()) {
			rows.textContent = "Scores unavailable. Reopen to retry.";
		}
	}
}
document.querySelector("#leaders").addEventListener("click", () => void load());
dialog.querySelector("#close").onclick = () => dialog.close();
dialog.onclose = () => document.activeElement.blur();

window.addEventListener("finish", ({ detail }) => {
	run = { plates: detail, submission: crypto.randomUUID() };
	selected = undefined;
	summary.textContent = "You stacked " + count(detail) + ".";
	notice.textContent = "Enter three initials to join the board.";
	form.hidden = false;
	dialog.showModal();
	initials.focus();
	void load();
});

form.onsubmit = async (event) => {
	event.preventDefault();
	const pending = run;
	const button = form.querySelector("button");
	button.disabled = true;
	notice.textContent = "Saving…";
	try {
		const result = await scores.submitScore({ ...pending, name: initials.value.toUpperCase() });
		if (run !== pending) {
			return;
		}
		selected = result.id;
		form.hidden = true;
		const rank = result.rows.find((record) => record.id === selected)?.rank;
		notice.textContent =
			rank === undefined ? "Saved outside the top 100." : "You placed #" + rank + "!";
		render(result.rows);
	} catch {
		if (run === pending) {
			notice.textContent = "Couldn’t save. Try again in a moment.";
		}
	} finally {
		button.disabled = false;
	}
};

window.addEventListener("newround", () => {
	run = undefined;
	selected = undefined;
	summary.textContent = "Tallest stacks";
	notice.textContent = "";
	form.hidden = true;
});
