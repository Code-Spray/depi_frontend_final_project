import React from "react";
import { Link } from "react-router-dom";
import { getImageUrl, photos } from "../utils/images";

export default function TripCard({ trip, index = 0 }) {
	const tripId = trip._id || trip.id;
	const fallbackImage = getImageUrl(photos[index % photos.length]);

	return (
		<div className="col-md-6 col-lg-4">
			<article className="trip-card">
				<Link to={`/trips/${tripId}`}>
					<div className="trip-image">
						<img src={trip.imageUrl || trip.image_url || fallbackImage} alt={trip.title} />
						<span className="image-tag">
							{trip.durationDays || trip.duration_days || trip.duration || "؟"} أيام
						</span>
						{trip.isDemo && <span className="demo-tag">مثال توضيحي</span>}
						<button
							className="heart"
							onClick={(e) => {
								e.preventDefault();
								e.currentTarget.classList.toggle("active");
							}}
						>
							<i className="bi bi-heart" />
						</button>
					</div>

					<div className="trip-info">
						<div className="text-muted small">
							<i className="bi bi-geo-alt me-1" />
							{trip.destination}
						</div>
						<h3>{trip.title}</h3>
						<p>
							{trip.description?.slice(0, 90) || "تجربة سفر مميزة بانتظارك."}
						</p>
						<div className="d-flex justify-content-between align-items-center border-top pt-3">
							<span className="small text-muted">
								{trip.isDemo ? "سعر المثال" : "يبدأ من"}
							</span>
							<strong className="price">
								{Number(trip.price || 0).toLocaleString("ar-EG")}{" "}
								<small>ج.م</small>
							</strong>
						</div>
					</div>
				</Link>
			</article>
		</div>
	);
}
