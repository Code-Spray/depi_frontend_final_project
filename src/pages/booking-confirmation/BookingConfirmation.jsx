import React from "react";
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { bookingsService } from "../../services/bookings";
import { useAuth } from "../../context/AuthContext";
import "./BookingConfirmation.css";

export default function BookingConfirmation() {
	const { id } = useParams();
	const { isAuthenticated } = useAuth();
	const [booking, setBooking] = useState(null);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!isAuthenticated) return;

		bookingsService
			.get(id)
			.then((res) =>
				setBooking(res.booking || res.data?.booking || res.data || res),
			)
			.catch((err) => setError(err.message))
			.finally(() => setLoading(false));
	}, [id, isAuthenticated]);

	if (!isAuthenticated) {
		return (
			<Navigate
				to="/login"
				state={{ from: `/booking-confirmation/${id}` }}
				replace
			/>
		);
	}

	return (
		<main className="container page-space text-center">
			<div className="success-icon">
				<i className="bi bi-check2" />
			</div>
			<span className="eyebrow">تأكيد الحجز</span>
			<h1>
				تفاصيل <em>طلبك</em>
			</h1>

			{loading ? (
				<p>جارٍ تحميل تفاصيل الحجز…</p>
			) : error ? (
				<div className="alert alert-warning">{error}</div>
			) : booking ? (
				<>
					<p>
						رقم الحجز: <b>{booking._id || booking.id}</b>
					</p>
					<p>
						الحالة: <b>{booking.status || "—"}</b>
					</p>
					<p>
						{booking.tripId?.title || booking.tripTitle || ""} ·{" "}
						{booking.travelDate || ""}
					</p>
				</>
			) : (
				<p>لم نعثر على تفاصيل لهذا الحجز.</p>
			)}

			<Link className="btn btn-primary rounded-pill px-4" to="/trips">
				استكشف المزيد من الرحلات
			</Link>
		</main>
	);
}
