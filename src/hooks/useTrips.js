import { useEffect, useState } from "react";
import { tripsService } from "../services/trips";

export function useTrips() {
	const [trips, setTrips] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	const loadTrips = () => {
		setLoading(true);
		setError("");

		tripsService
			.list()
			.then((res) => {
				const list = Array.isArray(res)
					? res
					: res.trips || res.data?.trips || res.data || [];
				setTrips(list);
			})
			.catch((err) => {
				setError(err.message);
			})
			.finally(() => {
				setLoading(false);
			});
	};

	useEffect(() => {
		loadTrips();
	}, []);

	return { trips, loading, error, retry: loadTrips };
}
