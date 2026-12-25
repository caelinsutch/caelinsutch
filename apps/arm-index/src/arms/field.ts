import { imagePath } from "./parts";
import {
	Mesh,
	MeshBasicMaterial,
	OrthographicCamera,
	PlaneGeometry,
	Scene,
	SRGBColorSpace,
	TextureLoader,
	WebGLRenderer,
} from "three";
import data from "./data.json";

export type Tile = { key: string; index: number; x: number; y: number; size: number };
export function createField(canvas: HTMLCanvasElement, repaint: () => void) {
	const context = canvas.getContext("webgl2", { alpha: true });
	if (!context) {
		return;
	}
	const renderer = new WebGLRenderer({ canvas, context, alpha: true });
	const camera = new OrthographicCamera(0, 1, 1, 0, 0.1, 10);
	camera.position.z = 2;
	const scene = new Scene();
	const geometry = new PlaneGeometry();
	const loader = new TextureLoader();
	let disposed = false;
	const materials = data.map(({ id }) => {
		const map = loader.load(imagePath(id, true), () => {
			if (!disposed) {
				repaint();
			}
		});
		map.colorSpace = SRGBColorSpace;
		return new MeshBasicMaterial({ map, transparent: true });
	});
	const meshes: Array<Mesh<PlaneGeometry, MeshBasicMaterial>> = [];
	return {
		resize(w: number, h: number) {
			renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
			renderer.setSize(w, h, false);
			camera.right = w;
			camera.top = h;
			camera.updateProjectionMatrix();
		},
		draw(tiles: Array<Tile>, height: number) {
			while (meshes.length < tiles.length) {
				const mesh = new Mesh(geometry, materials[0]);
				scene.add(mesh);
				meshes.push(mesh);
			}
			meshes.forEach((mesh, i) => {
				const t = tiles[i];
				mesh.visible = !!t;
				if (!t) {
					return;
				}
				mesh.material = materials[t.index];
				mesh.position.set(t.x, height - t.y, 0);
				mesh.scale.set(t.size, t.size, 1);
			});
			renderer.render(scene, camera);
		},
		dispose() {
			disposed = true;
			materials.forEach((m) => {
				m.map?.dispose();
				m.dispose();
			});
			geometry.dispose();
			renderer.dispose();
		},
	};
}
