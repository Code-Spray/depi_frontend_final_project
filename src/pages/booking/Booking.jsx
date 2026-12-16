import React from "react";
import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { bookingsService } from "../../services/bookings";
import { useAuth } from "../../context/AuthContext";

const bookingFields = [
	{ key: "fullName", label: "الاسم الكامل", type: "text", required: true },
	{ key: "email", label: "البريد الإلكتروني", type: "email", required: true },
	{ key: "phone", label: "رقم الهاتف", type: "tel", required: true },
	{
		key: "travelersCount",
		label: "عدد المسافرين",
		type: "number",
		required: false,
	},
	{ key: "travelDate", label: "تاريخ السفر", type: "date", required: true },
];

export default function Booking() {
	const { tripId } = useParams();
	const { isAuthenticated } = useAuth();
	const navigate = useNavigate();

	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [formData, setFormData] = useState({
		fullName: "",
		email: "",
		phone: "",
		travelersCount: 1,
		travelDate: "",
		notes: "",
	});

	if (!isAuthenticated) {
		return (
			<Navigate to="/login" state={{ from: `/booking/${tripId}` }} replace />
		);
	}

	const handleSubmit = async (e) => {
		e.preventDefault();
		setBusy(true);
		setError("");

		try {
			const booking = await bookingsService.create({ ...formData, tripId });
			const bookingId = booking.data?.bookingId || booking.data?.id || booking.bookingId || booking._id || booking.id || booking.booking?._id;
			navigate(`/booking-confirmation/${bookingId}`);
		} catch (err) {
			setError(err.message);
		} finally {
			setBusy(false);
		}
	};

	return (
		<main className="container page-space narrow">
			<span className="eyebrow">خطوة أخيرة</span>
			<h1>
				احجز <em>رحلتك</em>
			</h1>

			<form onSubmit={handleSubmit} className="form-card">
				{error && <div className="alert alert-danger">{error}</div>}

				{bookingFields.map((field) => (
					<label className="form-label" key={field.key}>
						{field.label}
						<input
							required={field.required}
							min={field.type === "number" ? 1 : undefined}
							type={field.type}
							className="form-control mt-2"
							value={formData[field.key]}
							onChange={(e) =>
								setFormData({ ...formData, [field.key]: e.target.value })
							}
						/>
					</label>
				))}

				<label className="form-label">
					ملاحظات
					<textarea
						className="form-control mt-2"
						rows="3"
						value={formData.notes}
						onChange={(e) =>
							setFormData({ ...formData, notes: e.target.value })
						}
					/>
				</label>

				<button className="btn btn-primary rounded-pill w-100" disabled={busy}>
					{busy ? "جارٍ الإرسال…" : "تأكيد طلب الحجز"}
				</button>
			</form>
		</main>
	);
}
