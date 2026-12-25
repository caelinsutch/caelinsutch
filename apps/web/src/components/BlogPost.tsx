import { ArrowLeft } from "@caelinsutch/ui/icons";
import type { FC, ReactNode } from "react";

interface BlogPostProps {
	title: string;
	date: Date;
	children: ReactNode;
}

const formatDate = (date: Date): string =>
	date.toLocaleDateString("en-US", {
		year: "numeric",
		month: "long",
		day: "numeric",
		timeZone: "UTC",
	});

export const BlogPost: FC<BlogPostProps> = ({ title, date, children }) => (
	<article className="note">
		<header>
			<div className="byline">
				<a href="/" target="_self">
					Caelin Sutch
				</a>{" "}
				· <time dateTime={date.toISOString()}>{formatDate(date)}</time>
			</div>
			<h1>{title}</h1>
		</header>
		<div className="prose">{children}</div>
		<a target="_blank" rel="noreferrer" className="back" href="/#writing">
			<ArrowLeft ssr size="inline" /> All writing
		</a>
	</article>
);
