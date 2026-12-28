import React, { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../../services/chat";
import "./Chat.css";

const MAX_MESSAGE_LENGTH = 2000;
const CHAT_STORAGE_KEY = "safar_chat_history";
const MAX_STORED_MESSAGES = 30;
const MAX_HISTORY_SENT = 10;

function loadStoredMessages() {
	try {
		const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(
			(msg) =>
				msg &&
				(msg.role === "user" || msg.role === "assistant") &&
				typeof msg.text === "string" &&
				msg.text.trim() !== ""
		);
	} catch {
		return [];
	}
}

export default function Chat() {
	const [messages, setMessages] = useState(loadStoredMessages);
	const [input, setInput] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const bottomRef = useRef(null);
	const inputRef = useRef(null);

	useEffect(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, loading]);

	useEffect(() => {
		try {
			sessionStorage.setItem(
				CHAT_STORAGE_KEY,
				JSON.stringify(messages.slice(-MAX_STORED_MESSAGES))
			);
		} catch {
			// Ignore storage quota or privacy-mode errors
		}
	}, [messages]);

	async function handleSubmit(e) {
		e.preventDefault();
		const trimmed = input.trim();

		if (!trimmed || loading) return;

		if (trimmed.length > MAX_MESSAGE_LENGTH) {
			setError(`الرسالة طويلة جداً. الحد الأقصى ${MAX_MESSAGE_LENGTH} حرف.`);
			return;
		}

		const history = messages.slice(-MAX_HISTORY_SENT).map((msg) => ({
			role: msg.role === "user" ? "user" : "model",
			text: msg.text,
		}));

		setError("");
		setInput("");
		setMessages((prev) => [...prev, { id: Date.now(), role: "user", text: trimmed }]);
		setLoading(true);

		try {
			const res = await sendChatMessage(trimmed, history);
			const reply = res?.data ?? "";
			setMessages((prev) => [
				...prev,
				{ id: Date.now() + 1, role: "assistant", text: reply },
			]);
		} catch (err) {
			setError(err.message || "حدث خطأ أثناء إرسال الرسالة.");
		} finally {
			setLoading(false);
		}
	}

	function handleNewChat() {
		if (loading) return;
		setMessages([]);
		setInput("");
		setError("");
		try {
			sessionStorage.removeItem(CHAT_STORAGE_KEY);
		} catch {
			// Ignore storage quota or privacy-mode errors
		}
		inputRef.current?.focus();
	}

	function handleKeyDown(e) {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSubmit(e);
		}
	}

	return (
		<main className="chat-page">
			<div className="chat-container">
				<header className="chat-header">
					<div className="chat-header-info">
						<div className="chat-header-icon">
							<i className="bi bi-chat-dots-fill" aria-hidden="true" />
						</div>
						<div>
							<h1>المحادثة</h1>
							<p>اكتب رسالتك وسنرد عليك فوراً</p>
						</div>
					</div>
					<button
						type="button"
						className="chat-new-btn"
						onClick={handleNewChat}
						disabled={loading || (messages.length === 0 && !error)}
						aria-label="بدء محادثة جديدة"
						title="محادثة جديدة"
					>
						<i className="bi bi-pencil-square" aria-hidden="true" />
						<span>محادثة جديدة</span>
					</button>
				</header>

				<section className="chat-messages" aria-live="polite">
					{messages.length === 0 ? (
						<div className="chat-empty">
							<i className="bi bi-chat-square-text" aria-hidden="true" />
							<p>ابدأ المحادثة بإرسال أول رسالة</p>
						</div>
					) : (
						messages.map((msg) => (
							<div
								key={msg.id}
								className={`chat-bubble ${msg.role === "user" ? "chat-bubble-user" : "chat-bubble-assistant"}`}
							>
								{msg.text}
							</div>
						))
					)}

					{loading && (
						<div className="chat-bubble chat-bubble-assistant chat-loading">
							جاري الرد...
						</div>
					)}

					<div ref={bottomRef} />
				</section>

				{error && (
					<div className="chat-error" role="alert">
						{error}
					</div>
				)}

				<form className="chat-form" onSubmit={handleSubmit}>
					<textarea
						ref={inputRef}
						value={input}
						onChange={(e) => setInput(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="اكتب رسالتك هنا..."
						rows={1}
						maxLength={MAX_MESSAGE_LENGTH}
						disabled={loading}
						aria-label="نص الرسالة"
					/>
					<button
						type="submit"
						className="btn btn-primary chat-send-btn"
						disabled={loading || !input.trim()}
						aria-label="إرسال الرسالة"
					>
						<i className="bi bi-send-fill" aria-hidden="true" />
						<span>إرسال</span>
					</button>
				</form>
			</div>
		</main>
	);
}
