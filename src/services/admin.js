import { request } from "./api";

function buildQuery(params) {
	const search = new URLSearchParams();
	if (params?.page) search.set("page", String(params.page));
	if (params?.limit) search.set("limit", String(params.limit));
	if (params?.isVisible === true || params?.isVisible === "true") {
		search.set("isVisible", "true");
	} else if (params?.isVisible === false || params?.isVisible === "false") {
		search.set("isVisible", "false");
	}
	const qs = search.toString();
	return qs ? `?${qs}` : "";
}

export const adminService = {
	trips: (params) => request(`/admin/trips${buildQuery(params)}`, { auth: true }),

	saveTrip: (id, data) =>
		request(id ? `/admin/trips/${id}` : "/admin/trips", {
			method: id ? "PUT" : "POST",
			body: data,
			auth: true,
		}),

	visibility: (id, isVisible) =>
		request(`/admin/trips/${id}/visibility`, {
			method: "PATCH",
			body: { isVisible },
			auth: true,
		}),

	deleteTrip: (id) =>
		request(`/admin/trips/${id}`, {
			method: "DELETE",
			auth: true,
		}),

	hotels: (params) =>
		request(`/admin/hotels${buildQuery(params)}`, { auth: true }),

	saveHotel: (id, data) =>
		request(id ? `/admin/hotels/${id}` : "/admin/hotels", {
			method: id ? "PUT" : "POST",
			body: data,
			auth: true,
		}),

	deleteHotel: (id) =>
		request(`/admin/hotels/${id}`, {
			method: "DELETE",
			auth: true,
		}),

	reviews: (params) =>
		request(`/admin/reviews${buildQuery(params)}`, { auth: true }),

	reviewVisibility: (id, isVisible) =>
		request(`/admin/reviews/${id}/visibility`, {
			method: "PATCH",
			body: { isVisible },
			auth: true,
		}),

	deleteReview: (id) =>
		request(`/admin/reviews/${id}`, {
			method: "DELETE",
			auth: true,
		}),
};
