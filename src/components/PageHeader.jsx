import React from "react";
export default function PageHeader({
	title,
	className = "",
	children,
}) {
	return (
		<main className={`container page-space ${className}`.trim()}>
			<h1>{title}</h1>
			{children}
		</main>
	);
}
