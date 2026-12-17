import React from "react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReviewForm from "../../components/ReviewForm";
import { tripsService } from "../../services/trips";
import { reviewsService } from "../../services/reviews";
import { getImageUrl, photos } from "../../utils/images";
import "./TripDetails.css";

export default function TripDetails() {
	const { id } = useParams();
	const [trip, setTrip] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	const [reviews, setReviews] = useState([]);
	const [reviewsLoading, setReviewsLoading] = useState(true);
	const [reviewsError, setReviewsError] = useState("");

	const loadTrip = () => {
		setLoading(true);
		setError("");

		tripsService
			.get(id)
			.then((res) => setTrip(res.trip || res.data?.trip || res.data || res))
			.catch((err) => setError(err.message))
			.finally(() => setLoading(false));
	};

	const loadReviews = () => {
		setReviewsLoading(true);
		setReviewsError("");

		reviewsService
			.list(id)
			.then((res) => {
				const list = Array.isArray(res)
					? res
					: res.reviews || res.data?.reviews || res.data || [];
				setReviews(list);
			})
			.catch((err) => setReviewsError(err.message))
			.finally(() => setReviewsLoading(false));
	};

	useEffect(() => {
		loadTrip();
		loadReviews();
	}, [id]);

	if (loading) {
		return (
			<main className="container page-space">جارٍ تحميل تفاصيل الرحلة…</main>
		);
	}

	if (error) {
		return (
			<main className="container page-space">
				<div className="alert alert-warning">
					{error}
					<button onClick={loadTrip} className="btn btn-sm btn-dark ms-3">
						إعادة المحاولة
					</button>
				</div>
			</main>
		);
	}

	if (!trip) {
		return (
			<main className="container page-space">
				<div className="empty-state">لم نعثر على هذه الرحلة.</div>
			</main>
		);
	}

	const days = trip.itinerary || trip.days || [];

	return (
		<main className="container page-space">
			<img
				className="detail-hero"
				src={trip.imageUrl || trip.image_url || getImageUrl(photos[0])}
				alt={trip.title}
			/>

			<div className="row mt-5 g-5">
				<div className="col-lg-8">
					<h1>{trip.title}</h1>
					<p className="text-muted">{trip.description}</p>

					<h3 className="mt-5">برنامج الرحلة</h3>
					{days.length ? (
						days.map((day, i) => (
							<div className="day-row" key={i}>
								<b>اليوم {day.day || day.day_number || i + 1}</b>
								<span>
									<strong>{day.title}</strong>
									<small>{day.description}</small>
								</span>
							</div>
						))
					) : (
						<p className="text-muted">لا يتوفر برنامج يومي مفصل لهذه الرحلة.</p>
					)}

					<h3 className="mt-5">آراء المسافرين</h3>
					{reviewsLoading ? (
						<p>جارٍ تحميل التقييمات…</p>
					) : reviewsError ? (
						<div className="alert alert-warning">
							{reviewsError}
							<button
								onClick={loadReviews}
								className="btn btn-sm btn-dark ms-3"
							>
								إعادة المحاولة
							</button>
						</div>
					) : reviews.length ? (
						reviews.map((review, i) => (
							<div className="review-row" key={review._id || review.id || i}>
								{"★".repeat(
									Math.min(5, Math.max(1, Number(review.rating) || 5)),
								)}
								{"☆".repeat(
									5 - Math.min(5, Math.max(1, Number(review.rating) || 5)),
								)}{" "}
								<b>
									{review.fullName || review.userName || review.reviewer_name}
								</b>
								{review.isDemo && (
									<span className="demo-note">مثال توضيحي</span>
								)}
								<p>{review.comment}</p>
							</div>
						))
					) : (
						<p className="text-muted">لا توجد تقييمات بعد.</p>
					)}

					<ReviewForm tripId={id} onCreated={loadReviews} />
				</div>

				<div className="col-lg-4">
					<div className="booking-card">
						<span className="text-muted">
							{trip.isDemo ? "سعر المثال" : "يبدأ من"}
						</span>
						<h2>
							{Number(trip.price).toLocaleString("ar-EG")} <small>ج.م</small>
						</h2>
						<p>
							<i className="bi bi-calendar3" />{" "}
							{trip.durationDays || trip.duration_days} أيام
						</p>
						{trip.hotelId?.name && (
							<p>
								<i className="bi bi-building" /> {trip.hotelId.name}
							</p>
						)}
						{trip.isDemo && (
							<p className="small text-muted">
								بيانات وأسعار توضيحية قابلة للتعديل من لوحة الإدارة.
							</p>
						)}

						{trip.isVisible === false || trip.is_visible === false ? (
							<div className="alert alert-secondary mb-0">
								هذه الرحلة غير متاحة للحجز حالياً.
							</div>
						) : (
							<Link
								className="btn btn-primary w-100 rounded-pill"
								to={`/booking/${id}`}
							>
								احجز هذه الرحلة
							</Link>
						)}
					</div>
				</div>
			</div>
		</main>
	);
}
