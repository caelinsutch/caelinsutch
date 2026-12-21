import type { FC } from "react";

interface PostData {
	title: string;
	date: Date;
	description: string;
}

interface Post {
	id: string;
	data: PostData;
}

interface BlogIndexProps {
	posts: Array<Post>;
}

const formatDate = (date: Date): string =>
	date.toLocaleDateString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
		timeZone: "UTC",
	});

export const BlogIndex: FC<BlogIndexProps> = ({ posts }) => (
	<section className="archive">
		<h1>Writing</h1>
		{posts.map(({ id, data }) => (
			<a className="entry" href={`/blog/${id}`} key={id}>
				<div>
					<h2>{data.title}</h2>
					<p>{data.description}</p>
				</div>
				<time dateTime={data.date.toISOString()}>{formatDate(data.date)}</time>
			</a>
		))}
	</section>
);
