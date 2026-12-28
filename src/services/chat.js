import { request } from "./api";

export function sendChatMessage(content, history = []) {
	return request("/chat", {
		method: "POST",
		body: { content, history },
	});
}
