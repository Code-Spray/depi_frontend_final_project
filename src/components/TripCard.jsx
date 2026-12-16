import React, { useState } from "react";
import { Link } from "react-router-dom";
import { getImageUrl, photos } from "../utils/images";
import "./TripCard.css";

export default function TripCard({ trip, index = 0 }) {
	const [liked, setLiked] = useState(false);
	const tripId = trip._id || trip.id;
	const fallbackImage = getImageUrl(photos[index % photos.length]);
	const duration = trip.durationDays || trip.duration_days || trip.duration || "؟";

	return (
		<div className="col-md-6 col-lg-4">
			<article className="trip-card">
				<div className="trip-image">
					<Link to={`/trips/${tripId}`} className="trip-image-link" tabIndex={-1} aria-hidden="true">
						<img
							src={trip.imageUrl || trip.image_url || fallbackImage}
							alt={trip.title}
							loading="lazy"
							decoding="async"
						/>
					</Link>
					<span className="image-tag">{duration} أيام</span>
					{trip.isDemo && <span className="demo-tag">مثال توضيحي</span>}
					<button
						type="button"
						className={`heart ${liked ? "active" : ""}`}
						aria-label={liked ? `إزالة ${trip.title} من المفضلة` : `إضافة ${trip.title} إلى المفضلة`}
						aria-pressed={liked}
						onClick={() => setLiked(!liked)}
					>
						<i className={`bi ${liked ? "bi-heart-fill" : "bi-heart"}`} aria-hidden="true" />
					</button>
				</div>

				<Link to={`/trips/${tripId}`} className="trip-info-link">
					<div className="trip-info">
						<div className="trip-destination">
							<i className="bi bi-geo-alt" aria-hidden="true" />
							<span>{trip.destination}</span>
						</div>
						<h3>{trip.title}</h3>
						<p>
							{trip.description?.slice(0, 90) || "تجربة سفر مميزة بانتظارك."}
						</p>
						<div className="trip-price-row">
							<span className="trip-price-label">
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
