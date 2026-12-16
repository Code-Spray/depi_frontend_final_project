import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
			"رحلة الأقصر وأسوان كانت منظمة من أول ما نزلنا القطر، والمرشد كان متعاون وعارف كل تفصيلة في البرنامج.",
		tripTitle: "الأقصر وأسوان",
	},
	{
		id: "rev-2",
		reviewer_name: "أحمد الشافعي",
		city: "الإسكندرية",
		rating: 5,
		comment:
			"كنت قلقان أسافر سيوة لوحدي، بس الفريق خلاني حاسس إني وسط صحابي. الغروب عند بحيرة فطناس والسفاري كانت تجربة لا تُنسى.",
		tripTitle: "واحة سيوة",
	},
	{
		id: "rev-3",
		reviewer_name: "نورهان طارق",
		city: "المنصورة",
		rating: 5,
		comment:
			"أكتر حاجة عجبتني سرعة الرد والاهتمام بالتفاصيل. الفندق كان نظيفاً وقريباً من كل الأماكن اللي كنا عايزين نزورها.",
		tripTitle: "إسطنبول",
	},
];

export default function Home() {
	const [trips, setTrips] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [query, setQuery] = useState("");
	const [duration, setDuration] = useState("");
	const navigate = useNavigate();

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

	const handleSearchSubmit = (e) => {
		e.preventDefault();
		const params = new URLSearchParams();
		if (query.trim()) params.set("q", query.trim());
		if (duration) params.set("duration", duration);
		const search = params.toString();
		navigate(search ? `/trips?${search}` : "/trips");
	};

	const cards = trips.filter((t) => t.isVisible !== false).slice(0, 3);

	return (
		<main id="main-content">
			<section className="hero">
				<div className="hero-bg" aria-hidden="true" />
				<div className="container position-relative">
					<div className="hero-copy">
						<span className="eyebrow">
							<i className="bi bi-compass" aria-hidden="true" />
							رحلات منظمة داخل مصر وخارجها
						</span>
						<h1>
							رحلتك القادمة
							<br />
							<em>أسهل مما تتوقع.</em>
						</h1>
						<p>
							اختر وجهتك من بين برامج واضحة الأسعار والمواعيد، مع متابعة
							مباشرة من فريقنا قبل السفر وحتى العودة.
						</p>

						<form
							className="hero-search-bar"
							onSubmit={handleSearchSubmit}
							role="search"
							aria-label="البحث السريع عن الرحلات"
						>
							<div className="hero-search-field">
								<label htmlFor="hero-destination" className="visually-hidden">
									الوجهة أو اسم الرحلة
								</label>
								<i className="bi bi-search" aria-hidden="true" />
								<input
									id="hero-destination"
									type="search"
									className="form-control"
									placeholder="ابحث عن وجهة (مثال: سيوة، الأقصر، إسطنبول)"
									value={query}
									onChange={(e) => setQuery(e.target.value)}
								/>
							</div>

							<div className="hero-search-select">
								<label htmlFor="hero-duration" className="visually-hidden">
									مدة الرحلة
								</label>
								<select
									id="hero-duration"
									className="form-select"
									value={duration}
									onChange={(e) => setDuration(e.target.value)}
								>
									<option value="">كل المدد</option>
									<option value="short">حتى 3 أيام</option>
									<option value="medium">4 إلى 6 أيام</option>
									<option value="long">7 أيام فأكثر</option>
								</select>
							</div>

							<button
								type="submit"
								className="btn btn-primary rounded-pill px-4"
							>
								ابحث الآن
							</button>
						</form>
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
						كل الرحلات <i className="bi bi-arrow-left" aria-hidden="true" />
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
					<div className="alert alert-warning d-flex align-items-center justify-content-between flex-wrap gap-2" role="alert">
						<span>{error}</span>
						<button type="button" onClick={loadTrips} className="btn btn-sm btn-dark">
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
							<span className="eyebrow">وجهات شائعة</span>
							<h2>
								إلى أين تأخذك <em>خططك؟</em>
							</h2>
						</div>
					</div>
					<div className="destination-grid">
						{featuredDestinations.map((name, i) => (
							<Link
								to={`/trips?q=${encodeURIComponent(name)}`}
								className={`destination d${i}`}
								key={name}
								style={{
									backgroundImage: `linear-gradient(0deg, rgba(16, 26, 25, 0.78), transparent 62%), url(${getImageUrl(photos[i])})`,
								}}
							>
								<span>
									{name}
									<i className="bi bi-arrow-up-left" aria-hidden="true" />
								</span>
							</Link>
						))}
					</div>
				</div>
			</section>

			<section className="why section">
				<div className="container">
					<div className="row align-items-center g-5">
						<div className="col-lg-6">
							<h2>
								نرتب التفاصيل.
								<br />
								<em>وأنت عِش اللحظة.</em>
							</h2>
							<p className="text-muted mt-3">
								من أول فكرة وحتى العودة، فريقنا يهتم بكل التفاصيل لتكون تجربتك
								سهلة، مريحة، وواضحة التكلفة.
							</p>
							<div className="feature-list">
								<div>
									<i className="bi bi-stars" aria-hidden="true" />
									<span>
										<b>برامج مجربة ومراجعة</b>
										<small>
											نختار مسارات وفنادق مجربة فعلياً، بعيداً عن البرامج
											التقليدية المكررة.
										</small>
									</span>
								</div>
								<div>
									<i className="bi bi-headset" aria-hidden="true" />
									<span>
										<b>متابعة في كل خطوة</b>
										<small>
											من أول استفسار قبل الحجز وحتى عودتك بالسلامة، فريقنا
											متاح لمساعدتك.
										</small>
									</span>
								</div>
								<div>
									<i className="bi bi-shield-check" aria-hidden="true" />
									<span>
										<b>أسعار شفافة بدون مفاجآت</b>
										<small>
											كل تفاصيل الإقامة والانتقالات موضحة مسبقاً في صفحة
											الرحلة قبل تأكيد الحجز.
										</small>
									</span>
								</div>
							</div>
						</div>
						<div className="col-lg-6">
							<img
								className="why-image"
								src={getImageUrl("photo-1500530855697-b586d89ba3ee")}
								alt="مسافر يستمتع بالطبيعة في رحلة برية"
								loading="lazy"
								decoding="async"
							/>
						</div>
					</div>
				</div>
			</section>

			<section className="quote-section">
				<div className="container">
					<div className="text-center mb-4">
						<span className="eyebrow">تجارب حقيقية</span>
						<h2>
							آراء <em>المسافرين</em>
						</h2>
					</div>
					<div className="row g-4 mt-2">
						{travelerReviews.map((review) => (
							<div className="col-md-4" key={review.id}>
								<div className="review-card h-100">
									<div>
										<div
											className="quote-stars mb-2"
											aria-label={`تقييم ${review.rating} من 5`}
										>
											{"★".repeat(review.rating)}
										</div>
										<p className="review-comment-text">"{review.comment}"</p>
									</div>
									<div className="review-meta">
										<div>
											<b>{review.reviewer_name}</b>
											<small className="text-muted ms-2">· {review.city}</small>
										</div>
										<Link to={`/trips?q=${encodeURIComponent(review.tripTitle)}`}>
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
						رحلتك القادمة <em>تبدأ باختيار واحد.</em>
					</h2>
					<p>تصفح البرامج المتاحة واختر الموعد المناسب لك.</p>
					<Link to="/trips" className="btn btn-light rounded-pill px-4">
						اكتشف الرحلات <i className="bi bi-arrow-left ms-2" aria-hidden="true" />
					</Link>
				</div>
			</section>
		</main>
	);
}
