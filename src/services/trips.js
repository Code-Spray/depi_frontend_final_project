import { request } from "./api";

export const tripsService = {
	list: () => request("/trips?limit=100"),

	get: (id) => request(`/trips/${id}`),
};
