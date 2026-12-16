import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import TripCard from "../../components/TripCard";
import { tripsService } from "../../services/trips";

export default function Trips() {
	const [trips, setTrips] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [page, setPage] = useState(1);
	const [searchParams, setSearchParams] = useSearchParams();

	const initialQuery = searchParams.get("q") || "";
	const initialDuration = searchParams.get("duration") || "";

	const [query, setQuery] = useState(initialQuery);
	const [duration, setDuration] = useState(initialDuration);

	useEffect(() => {
		setQuery(searchParams.get("q") || "");
		setDuration(searchParams.get("duration") || "");
		setPage(1);
	}, [searchParams]);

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

	const updateFilters = (nextQuery, nextDuration) => {
		const params = new URLSearchParams();
		if (nextQuery.trim()) params.set("q", nextQuery.trim());
		if (nextDuration) params.set("duration", nextDuration);
		setSearchParams(params);
		setPage(1);
	};

	const visibleTrips = useMemo(() => {
		const q = query.trim().toLowerCase();
		return trips.filter((item) => {
			if (item.isVisible === false) return false;

			if (q) {
				const hay = `${item.title || ""} ${item.destination || ""} ${item.description || ""}`.toLowerCase();
				if (!hay.includes(q)) return false;
			}

			if (duration) {
				const days = Number(item.durationDays || item.duration_days || item.duration || 0);
				if (duration === "short" && days > 3) return false;
				if (duration === "medium" && (days < 4 || days > 6)) return false;
				if (duration === "long" && days < 7) return false;
			}

			return true;
		});
	}, [trips, query, duration]);

	const perPage = 6;
	const totalPages = Math.ceil(visibleTrips.length / perPage);
	const shownTrips = visibleTrips.slice((page - 1) * perPage, page * perPage);

	return (
		<main id="main-content" className="container page-space">
			<h1>
				اختر وجهتك <em>القادمة</em>
			</h1>
			<p className="text-muted">رحلات منظمة بأسعار واضحة ومواعيد مرنة.</p>

			<div className="row g-3 align-items-center mt-3 mb-4">
				<div className="col-md-6">
					<label htmlFor="trips-search" className="visually-hidden">
						ابحث عن رحلة أو وجهة
					</label>
					<input
						id="trips-search"
						type="search"
						className="form-control"
						placeholder="ابحث بالوجهة أو اسم الرحلة..."
						value={query}
						onChange={(e) => {
							setQuery(e.target.value);
							updateFilters(e.target.value, duration);
						}}
					/>
				</div>
				<div className="col-md-4">
					<label htmlFor="trips-duration" className="visually-hidden">
						تصفية حسب المدة
					</label>
					<select
						id="trips-duration"
						className="form-select"
						value={duration}
						onChange={(e) => {
							setDuration(e.target.value);
							updateFilters(query, e.target.value);
						}}
					>
						<option value="">كل المدد</option>
						<option value="short">حتى 3 أيام</option>
						<option value="medium">4 إلى 6 أيام</option>
						<option value="long">7 أيام فأكثر</option>
					</select>
				</div>
				{(query || duration) && (
					<div className="col-md-2">
						<button
							type="button"
							className="btn btn-outline-dark w-100"
							onClick={() => {
								setQuery("");
								setDuration("");
								updateFilters("", "");
							}}
						>
							إعادة ضبط
						</button>
					</div>
				)}
			</div>

			{loading ? (
				<div className="row g-4 mt-2">
					{[1, 2, 3, 4, 5, 6].map((i) => (
						<div className="col-md-6 col-lg-4" key={i}>
							<div className="skeleton" />
						</div>
					))}
				</div>
			) : error ? (
				<div className="alert alert-warning d-flex align-items-center justify-content-between flex-wrap gap-2" role="alert">
					<span>{error}</span>
					<button type="button" onClick={loadTrips} className="btn btn-sm btn-dark">
						إعادة المحاولة
					</button>
				</div>
			) : !visibleTrips.length ? (
				<div className="empty-state">
					لا توجد رحلات مطابقة لخيارات البحث الحالية.
				</div>
			) : (
				<>
					<div className="row g-4 mt-1">
						{shownTrips.map((trip, i) => (
							<TripCard key={trip._id || trip.id || i} trip={trip} index={i} />
						))}
					</div>

					{totalPages > 1 && (
						<nav className="d-flex justify-content-center gap-2 mt-5" aria-label="ترقيم صفحات الرحلات">
							{Array.from({ length: totalPages }, (_, i) => {
								const num = i + 1;
								const active = page === num;
								return (
									<button
										key={num}
										type="button"
										className={`page-btn ${active ? "selected" : ""}`}
										aria-current={active ? "page" : undefined}
										aria-label={`الصفحة ${num}`}
										onClick={() => setPage(num)}
									>
										{num}
									</button>
								);
							})}
						</nav>
					)}
				</>
			)}
		</main>
	);
}
