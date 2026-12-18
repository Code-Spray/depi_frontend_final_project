import { request } from "./api";

export const authService = {
	login: (data) =>
		request("/auth/login", {
			method: "POST",
			body: data,
		}),

	signup: (data) =>
		request("/auth/signup", {
			method: "POST",
			body: data,
		}),

	user: (id) => request(`/users/${id}`, { auth: true }),
};
