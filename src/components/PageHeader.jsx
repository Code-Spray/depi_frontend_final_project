import React from "react";
export default function PageHeader({
	title,
	eyebrow = "اكتشف سَفَر",
	className = "",
	children,
}) {
	return (
		<main className={`container page-space ${className}`.trim()}>
			<span className="eyebrow">{eyebrow}</span>
			<h1>{title}</h1>
			{children}
		</main>
	);
}
