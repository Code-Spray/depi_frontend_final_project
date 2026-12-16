import React from "react";
import { useState } from "react";
import { reviewsService } from "../services/reviews";
import { useAuth } from "../context/AuthContext";

export default function ReviewForm({ tripId, onCreated }) {
	const { isAuthenticated, user } = useAuth();
	const [rating, setRating] = useState(5);
	const [comment, setComment] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	if (!isAuthenticated) {
		return <p className="small text-muted mt-4">سجّل الدخول لإضافة تقييم.</p>;
	}

	const handleSubmit = async (e) => {
		e.preventDefault();
		setBusy(true);
		setError("");
		setSuccess("");

		try {
			await reviewsService.create({
				tripId,
				name: user?.nickname || user?.fullName || user?.username || "زائر",
				rating: Number(rating),
				comment,
			});
			setComment("");
			setSuccess("تم إرسال تقييمك.");
			onCreated();
		} catch (err) {
			setError(err.message);
		} finally {
			setBusy(false);
		}
	};

	return (
		<form onSubmit={handleSubmit} className="review-form mt-4">
			<h4>شاركنا رأيك</h4>
			{error && <div className="alert alert-danger">{error}</div>}
			{success && <div className="alert alert-success">{success}</div>}

			<div className="row g-2">
				<div className="col-4">
					<label className="form-label">
						التقييم
						<select
							className="form-select"
							value={rating}
							onChange={(e) => setRating(e.target.value)}
						>
							{[5, 4, 3, 2, 1].map((num) => (
								<option key={num} value={num}>
									{num} / 5
								</option>
							))}
						</select>
					</label>
				</div>

				<div className="col-12">
					<label className="form-label">
						تعليقك
						<textarea
							className="form-control"
							required
							maxLength="1200"
							rows="3"
							value={comment}
							onChange={(e) => setComment(e.target.value)}
						/>
					</label>
				</div>
			</div>

			<button className="btn btn-outline-dark rounded-pill" disabled={busy}>
				{busy ? "جارٍ الإرسال…" : "إرسال التقييم"}
			</button>
		</form>
	);
}
