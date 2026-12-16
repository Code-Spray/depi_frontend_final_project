import { request } from "./api";

function buildAdminBookingQuery(params) {
	const search = new URLSearchParams();
	if (params?.page) search.set("page", String(params.page));
	if (params?.limit) search.set("limit", String(params.limit));
	if (params?.status) search.set("status", params.status);
	const qs = search.toString();
	return qs ? `?${qs}` : "";
}

export const bookingsService = {
	list: () => request("/booking?limit=100", { auth: true }),

	create: (data) =>
		request("/booking", {
			method: "POST",
			body: data,
			auth: true,
		}),

	get: (id) => request(`/booking/${id}`, { auth: true }),

	adminList: (params) =>
		request(`/admin/booking${buildAdminBookingQuery(params)}`, { auth: true }),

	adminGet: (id) => request(`/admin/booking/${id}`, { auth: true }),

	status: (id, status) =>
		request(`/admin/booking/${id}/status`, {
			method: "PATCH",
			body: { status },
			auth: true,
		}),
};
