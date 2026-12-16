import React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TripCard from "../../components/TripCard";
import { tripsService } from "../../services/trips";
import { getImageUrl, photos } from "../../utils/images";
import "./Home.css";

const featuredDestinations = [
	"الأقصر وأسوان",
	"واحة سيوة",
	"إسطنبول",
	"روما",
];

export default function Home() {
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

	const cards = trips.filter((t) => t.isVisible !== false).slice(0, 3);

	return (
		<>
			<section className="hero">
				<div className="hero-bg" />
				<div className="container position-relative">
					<div className="hero-copy">
						<span className="eyebrow">
							<i className="bi bi-sun" /> رحلتك تبدأ من هنا
						</span>
						<h1>
							العالم أوسع
							<br />
							مما <em>تتخيل.</em>
						</h1>
						<p>
							اكتشف أماكن جديدة، عش لحظات استثنائية، واترك لنا تفاصيل رحلتك
							القادمة.
						</p>
						<Link
							to="/trips"
							className="btn btn-primary btn-lg rounded-pill px-5"
						>
							استكشف الرحلات <i className="bi bi-arrow-left ms-2" />
						</Link>
					</div>
					<div className="hero-note">
						<i className="bi bi-compass" />
						<span>
							العالم ينتظرك
							<br />
							<small>اختر وجهتك التالية</small>
						</span>
					</div>
				</div>
			</section>

			<section className="section container">
				<div className="section-head">
					<div>
						<span className="eyebrow">اختياراتنا لك</span>
						<h2>
							رحلات تستحق <em>أن تُعاش</em>
						</h2>
					</div>
					<Link to="/trips" className="arrow-link">
						كل الرحلات <i className="bi bi-arrow-left" />
					</Link>
				</div>

				{loading ? (
					<div className="row g-4">
						{[1, 2, 3].map((i) => (
							<div className="col-md-4" key={i}>
								<div className="skeleton" />
							</div>
						))}
					</div>
				) : error ? (
					<div className="alert alert-warning">
						{error}
						<button onClick={loadTrips} className="btn btn-sm btn-dark ms-3">
							إعادة المحاولة
						</button>
					</div>
				) : cards.length ? (
					<div className="row g-4">
						{cards.map((trip, i) => (
							<TripCard key={trip._id || trip.id || i} trip={trip} index={i} />
						))}
					</div>
				) : (
					<div className="empty-state">لا توجد رحلات مميزة متاحة حالياً.</div>
				)}
			</section>

			<section className="destinations">
				<div className="container">
					<div className="section-head">
						<div>
							<span className="eyebrow">وجهات مختارة</span>
							<h2>
								إلى أين تأخذك <em>أحلامك؟</em>
							</h2>
						</div>
					</div>
					<div className="destination-grid">
						{featuredDestinations.map((name, i) => (
							<Link
								to="/trips"
								className={`destination d${i}`}
								key={name}
								style={{
									backgroundImage: `linear-gradient(0deg,#101a19aa,transparent 65%),url(${getImageUrl(photos[i])})`,
								}}
							>
								<span>
									{name}
									<i className="bi bi-arrow-up-left" />
								</span>
							</Link>
						))}
					</div>
				</div>
			</section>

			<section className="why section">
				<div className="container row align-items-center g-5">
					<div className="col-lg-6">
						<span className="eyebrow">لماذا سَفَر؟</span>
						<h2>
							نرتب التفاصيل.
							<br />
							<em>وأنت عِش اللحظة.</em>
						</h2>
						<p className="text-muted mt-3">
							من أول فكرة وحتى العودة، فريقنا يهتم بكل التفاصيل لتكون تجربتك
							سهلة، مريحة، ومليئة بالذكريات الجميلة.
						</p>
						<div className="feature-list">
							<div>
								<i className="bi bi-stars" />
								<span>
									<b>تجارب منتقاة</b>
									<small>رحلات صممناها بعناية لتناسبك</small>
								</span>
							</div>
							<div>
								<i className="bi bi-headset" />
								<span>
									<b>معك في كل خطوة</b>
									<small>فريقنا جاهز لدعمك قبل وأثناء السفر</small>
								</span>
							</div>
							<div>
								<i className="bi bi-heart" />
								<span>
									<b>اهتمام من القلب</b>
									<small>لأن كل مسافر يستحق تجربة مختلفة</small>
								</span>
							</div>
						</div>
					</div>
					<div className="col-lg-6">
						<img
							className="why-image"
							src={getImageUrl("photo-1500530855697-b586d89ba3ee")}
							alt="مسافر يستمتع بالطبيعة"
						/>
						<div className="floating-note">
							<b>لحظات لا تُنسى</b>
							<span>تبدأ باختيار واحد</span>
						</div>
					</div>
				</div>
			</section>

			<section className="quote-section">
				<div className="container text-center">
					<span className="eyebrow">آراء المسافرين</span>
					<p className="text-muted mt-3">
						تظهر التقييمات عند توفرها من خلال الرحلات.
					</p>
				</div>
			</section>

			<section className="cta container">
				<div>
					<span className="eyebrow">مستعد للمغامرة؟</span>
					<h2>
						حكايتك القادمة <em>تبدأ الآن.</em>
					</h2>
					<p>دع العالم يفاجئك، ونحن نهتم بالباقي.</p>
					<Link to="/trips" className="btn btn-light rounded-pill px-4">
						اكتشف رحلتك <i className="bi bi-arrow-left ms-2" />
					</Link>
				</div>
			</section>
		</>
	);
}
