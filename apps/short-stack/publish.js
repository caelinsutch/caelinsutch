import { shortStack, workerConfig } from "@caelinsutch/arcade/config";
import { publish } from "@caelinsutch/mac-release/publish";

await publish({
	title: shortStack.title,
	config: workerConfig(shortStack),
	mode: process.argv[2],
	downloadURL: "https://" + shortStack.domain + "/" + shortStack.slug + "/download",
});
