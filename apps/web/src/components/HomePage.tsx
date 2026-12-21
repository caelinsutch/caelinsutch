import coast from "../assets/coast.webp";
export const HomePage = () => (
	<figure className="coast">
		<img
			src={coast.src}
			width={coast.width}
			height={coast.height}
			alt="Steep cliffs sloping into the blue sea, with a small boat offshore"
		/>
		<figcaption>
			<span>June 2024</span>
			<span>Fujifilm X100VI</span>
		</figcaption>
	</figure>
);
