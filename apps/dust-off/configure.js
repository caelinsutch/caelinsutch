import { writeFileSync } from "node:fs";
import { dustOff, workerConfig } from "@caelinsutch/arcade/config";
writeFileSync("wrangler.jsonc", JSON.stringify(workerConfig(dustOff), null, "\t") + "\n");
