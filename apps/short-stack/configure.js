import { writeFileSync } from "node:fs";
import { shortStack, workerConfig } from "@caelinsutch/arcade/config";
writeFileSync("wrangler.jsonc", JSON.stringify(workerConfig(shortStack), null, "\t") + "\n");
