import React, { useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { bookingsService } from "../../services/bookings";
import { useAuth } from "../../context/AuthContext";

const bookingFields = [
	{ key: "fullName", label: "الاسم الكامل", type: "text", required: true, autoComplete: "name" },
	{ key: "email", label: "البريد الإلكتروني", type: "email", required: true, autoComplete: "email" },
	{ key: "phone", label: "رقم الهاتف", type: "tel", required: true, autoComplete: "tel" },
	{
		key: "travelersCount",
		label: "عدد المسافرين",
		type: "number",
		required: true,
		helper: "الحد الأدنى مسافر واحد",
	},
	{ key: "travelDate", label: "تاريخ السفر", type: "date", required: true },
];

export default function Booking() {
	const { tripId } = useParams();
	const { isAuthenticated } = useAuth();
	const navigate = useNavigate();
	const errorRef = useRef(null);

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
			const bookingId =
				booking.data?.bookingId ||
				booking.data?.id ||
				booking.bookingId ||
				booking._id ||
				booking.id ||
				booking.booking?._id;
			navigate(`/booking-confirmation/${bookingId}`);
		} catch (err) {
			setError(err.message);
			requestAnimationFrame(() => errorRef.current?.focus());
		} finally {
			setBusy(false);
		}
	};

	return (
		<main id="main-content" className="container page-space narrow">
			<h1>
				احجز <em>رحلتك</em>
			</h1>
			<p className="text-muted">أدخل بيانات المسافرين لتأكيد طلب الحجز.</p>

			<form onSubmit={handleSubmit} className="form-card">
				{error && (
					<div ref={errorRef} className="alert alert-danger mb-0" role="alert" tabIndex={-1}>
						{error}
					</div>
				)}

				{bookingFields.map((field) => {
					const inputId = `booking-${field.key}`;
					const helpId = field.helper ? `${inputId}-help` : undefined;
					return (
						<div key={field.key}>
							<label htmlFor={inputId} className="form-label mb-1 fw-semibold">
								{field.label}
							</label>
							<input
								id={inputId}
								required={field.required}
								min={field.type === "number" ? 1 : undefined}
								type={field.type}
								autoComplete={field.autoComplete}
								aria-describedby={helpId}
								className="form-control mt-1"
								value={formData[field.key]}
								onChange={(e) =>
									setFormData({ ...formData, [field.key]: e.target.value })
								}
							/>
							{field.helper && (
								<div id={helpId} className="form-text text-muted">
									{field.helper}
								</div>
							)}
						</div>
					);
				})}

				<div>
					<label htmlFor="booking-notes" className="form-label mb-1 fw-semibold">
						ملاحظات إضافية (اختياري)
					</label>
					<textarea
						id="booking-notes"
						className="form-control mt-1"
						rows="3"
						placeholder="مثال: طلب غرفة متجاورة أو احتياجات خاصة"
						value={formData.notes}
						onChange={(e) =>
							setFormData({ ...formData, notes: e.target.value })
						}
					/>
				</div>

				<button type="submit" className="btn btn-primary rounded-pill w-100" disabled={busy}>
					{busy ? "جارٍ الإرسال…" : "تأكيد طلب الحجز"}
				</button>
			</form>
		</main>
	);
}
