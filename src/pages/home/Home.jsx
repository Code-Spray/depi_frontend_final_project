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

const travelerReviews = [
	{
		id: "rev-1",
		reviewer_name: "سارة محمود",
		city: "القاهرة",
		rating: 5,
		comment:
			"رحلة الأقصر وأسوان كانت فوق الوصف بجد. من أول ما نزلنا القطر وكل حاجة متظبطة بالملي، والمرشد كان دمه خفيف وعارف كل تفصيلة.",
		tripTitle: "الأقصر وأسوان",
	},
	{
		id: "rev-2",
		reviewer_name: "أحمد الشافعي",
		city: "الإسكندرية",
		rating: 5,
		comment:
			"كنت قلقان أسافر سيوة لوحدي، بس الفريق خلاني حاسس إني وسط صحابي. الغروب عند بحيرة فطناس والسفاري دي ذكريات مستحيل تتنسي.",
		tripTitle: "واحة سيوة",
	},
	{
		id: "rev-3",
		reviewer_name: "نورهان طارق",
		city: "المنصورة",
		rating: 5,
		comment:
			"أكتر حاجة عجبتني إنهم بيردوا في أي وقت ومهتمين بأصغر التفاصيل. الفندق كان نضيف جداً وقريب من كل الأماكن اللي كنا عايزين نزورها.",
		tripTitle: "إسطنبول",
	},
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
						<h1>
							العالم أوسع
							<br />
							مما{" "}
							<em className="hero-highlight">
								تتخيل.
								<svg
									className="hero-underline"
									viewBox="0 0 210 18"
									fill="none"
									aria-hidden="true"
								>
									<path
										d="M4 13.5C58 4.5 142 3 206 11.5"
										stroke="currentColor"
										strokeWidth="4"
										strokeLinecap="round"
									/>
								</svg>
							</em>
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
							<div className="col-md-6 col-lg-4" key={i}>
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
							<h2>
								إلى أين تأخذك <em>أحلامك؟</em>
							</h2>
							<div
								className="heading-ornament heading-ornament--start"
								aria-hidden="true"
							>
								<i className="bi bi-geo-alt" />
								<span />
							</div>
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
				<div className="container">
					<div className="row align-items-center g-4 g-lg-5">
						<div className="col-lg-6">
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
										<b>أماكن ليها روح</b>
										<small>
											بنختارلك رحلات وتجارب مجربة بجد، بعيد عن البرامج التقليدية
											المكررة
										</small>
									</span>
								</div>
								<div>
									<i className="bi bi-headset" />
									<span>
										<b>معاك في كل خطوة</b>
										<small>
											من أول سؤال قبل الحجز ولحد ما ترجع بالسلامة، هتلاقينا جنبك
											وقت ما تحتاجنا
										</small>
									</span>
								</div>
								<div>
									<i className="bi bi-heart" />
									<span>
										<b>اهتمام بالتفاصيل الصغيرة</b>
										<small>
											عشان عارفين إن كل مسافر ليه ذوقه، بنهتم باللي يريحك ويخلي
											رحلتك شبهك
										</small>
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
				</div>
			</section>

			<section className="quote-section">
				<div className="container">
					<h2 className="text-center">
						آراء <em>المسافرين</em>
					</h2>
					<div className="heading-ornament" aria-hidden="true">
						<span />
						<i className="bi bi-compass" />
						<span />
					</div>
					<div className="row g-4 mt-2 justify-content-center">
						{travelerReviews.map((review) => (
							<div className="col-12 col-md-6 col-lg-4" key={review.id}>
								<div className="review-card h-100">
									<div className="quote-stars m-0 mb-2">
										{"★".repeat(review.rating)}
									</div>
									<p className="review-comment-text">"{review.comment}"</p>
									<div className="review-meta">
										<div className="review-author">
											<b>{review.reviewer_name}</b>
											<small className="text-muted ms-2">· {review.city}</small>
										</div>
										<Link to="/trips" className="review-trip-link">
											{review.tripTitle}
										</Link>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="cta container">
				<div>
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
