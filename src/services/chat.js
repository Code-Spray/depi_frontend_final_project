import { request } from "./api";

export function sendChatMessage(content) {
	return request("/chat", {
		method: "POST",
		body: { content },
	});
}
