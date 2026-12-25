import { catalog } from "../catalog";
export function GET() {
	return Response.json(catalog.map(({ name }) => name));
}
