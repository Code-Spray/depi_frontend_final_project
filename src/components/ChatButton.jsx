import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./ChatButton.css";

export default function ChatButton() {
	const { pathname } = useLocation();

	if (pathname === "/chat") {
		return null;
	}

	return (
		<Link
			to="/chat"
			className="chat-fab"
			aria-label="فتح صفحة المحادثة"
			title="المحادثة"
		>
			<i className="bi bi-chat-dots-fill" aria-hidden="true" />
		</Link>
	);
}
