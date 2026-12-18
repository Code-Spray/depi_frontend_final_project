import { request } from "./api";

export const reviewsService = {
	list: (id) => request(`/reviews/${id}`),

	create: (data) =>
		request("/reviews", {
			method: "POST",
			body: data,
			auth: true,
		}),
};
