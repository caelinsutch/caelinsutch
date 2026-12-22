import * as T from "three";
import url from "./paper001.jpg";

// ambientCG Paper 001 (CC0). Keep one continuous sheet-space color map.
// The grain is pigment variation only, with no raised fiber normals.
export const paperStock = new T.TextureLoader().load(url);
paperStock.anisotropy = 4;
