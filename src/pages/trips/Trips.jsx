import React from "react";
import { useEffect, useState } from "react";
import TripCard from "../../components/TripCard";
import { tripsService } from "../../services/trips";

export default function Trips() {
	const [trips, setTrips] = useState([]);
	const [error, setError] = useState("");
	const [page, setPage] = useState(1);

	const loadTrips = () => {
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
			});
	};

	useEffect(() => {
		loadTrips();
	}, []);


// 	{
//   "id": 1,
//   "title": "Sharm Weekend",
//   "destination": "Sharm El Sheikh",
//   "description": "Sample trip for testing",
//   "price": "5500.00",
//   "duration_days": 3,
//   "image_url": null,
//   "hotel_id": 1,
//   "is_visible": true,
//   "created_at": "2026-12-02T10:30:00.000Z",
//   "updated_at": "2026-12-02T10:30:00.000Z",
//   "itinerary": [
//     { "id": 1, "day_number": 1, "title": "Arrival", "description": "Check-in and free time" }
//   ]
// }

	const perPage = 6;
	const visibleTrips = trips.filter((item) => item.isVisible !== false);
	const totalPages = Math.ceil(visibleTrips.length / perPage);
	const shownTrips = visibleTrips.slice((page - 1) * perPage, page * perPage);

	return (
		<main className="container page-space">
			<h1>
				اختر وجهتك <em>القادمة</em>
			</h1>
			<p className="text-muted">رحلات صُممت لتصنع ذكريات تدوم.</p>

			{error ? (
				<div className="alert alert-warning">
					{error}{" "}
					<button onClick={loadTrips} className="btn btn-sm btn-dark ms-3">
						إعادة المحاولة
					</button>
				</div>
			) : !visibleTrips.length ? (
				<div className="empty-state">لا توجد رحلات متاحة حالياً.</div>
			) : (
				<>
					<div className="row g-4 mt-2">
						{shownTrips.map((trip, i) => (
							<TripCard key={trip._id || trip.id} trip={trip} index={i} />
						))}
					</div>

					<div className="d-flex justify-content-center gap-2 mt-5">
						{Array.from({ length: totalPages }, (_, i) => (
							<button
								key={i}
								className={`page-btn ${page === i + 1 ? "selected" : ""}`}
								onClick={() => setPage(i + 1)}
							>
								{i + 1}
							</button>
						))}
					</div>
				</>
			)}
		</main>
	);
}
