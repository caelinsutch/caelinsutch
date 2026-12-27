const smooth = (v: number) => v * v * (3 - 2 * v);
// Seeded multiscale noise keeps the same veins across takes.
export function marble() {
	const side = 1024;
	const tile = document.createElement("canvas");
	tile.width = tile.height = side;
	const ctx = tile.getContext("2d");
	if (!ctx) {
		return tile;
	}
	const field = ctx.createImageData(side, side);
	let seed = 384;
	const rand = () => {
		seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
		return seed / 4_294_967_296 - 0.5;
	};
	const lattice = Float32Array.from({ length: 65_536 }, rand);

	function noise(x: number, y: number) {
		const i = Math.floor(x),
			j = Math.floor(y);
		const u = smooth(x - i),
			v = smooth(y - j);
		const a = (i + j * 256) & 65_535;
		return (
			(lattice[a] * (1 - u) + lattice[(a + 1) & 65_535] * u) * (1 - v) +
			(lattice[(a + 256) & 65_535] * (1 - u) + lattice[(a + 257) & 65_535] * u) * v
		);
	}
	for (let j = 0; j < side; j++) {
		for (let i = 0; i < side; i++) {
			const x = i / side,
				y = j / side;
			const cloud = noise(x * 4, y * 4);
			const fine = noise(x * 45, y * 45) + 0.42 * noise(x * 120, y * 120);
			const fold = x * 2.4 + y * 3.7 + cloud + 0.26 * noise(x * 12, y * 12) + 0.055 * fine;
			const vein = Math.abs(fold - Math.round(fold));
			const shade =
				cloud * 16 +
				fine * 6 +
				rand() * 8 -
				(18 / (1 + vein * 120) + 6 / (1 + vein * 12)) * (0.9 + noise(9 * x, 9 * y));
			const index = (j * side + i) * 4;
			field.data[index] = 244 + shade;
			field.data[index + 1] = 242 + shade;
			field.data[index + 2] = 237 + shade;
			field.data[index + 3] = 255;
		}
	}
	ctx.putImageData(field, 0, 0);
	return tile;
}
