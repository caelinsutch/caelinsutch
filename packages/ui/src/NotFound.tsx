import { ArrowLeft } from "./streamline";

const four = "M61 0H91V75H106V96H91V120H65V96H0V76ZM65 28 27 75H65Z";

export function NotFound({ label }: { label: string }) {
	return (
		<main className="not-found">
			<svg
				data-artwork="illustration"
				aria-hidden="true"
				viewBox="0 0 396 120"
				fill="currentColor"
				fillRule="evenodd"
			>
				<path d={four} />
				<g className="sunrise" transform="translate(126 -12) scale(3)">
					<path d="M20 3H28L25 26H23ZM9 8 16 5 21 26 19 27ZM2 19 6 12 17 28 15 30ZM1 24 13 32H3ZM32 5 39 8 29 27 27 26ZM42 12 46 19 33 30 31 28ZM47 24 45 32H35ZM6 35H42V39H6ZM13 42H35V46H13Z" />
				</g>
				<path d={four} transform="translate(290)" />
			</svg>
			<h1 aria-label="404 — Page not found">Page not found</h1>
			<a href="/" target="_blank" rel="noreferrer">
				<ArrowLeft ssr size="inline" />
				{label}
			</a>
		</main>
	);
}
