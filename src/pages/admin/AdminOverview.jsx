import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminService } from "../../services/admin";
import { bookingsService } from "../../services/bookings";

function getTotal(result, key) {
	if (!result) return 0;
	if (result.meta && typeof result.meta.total === "number") {
		return result.meta.total;
	}
	const list = Array.isArray(result)
		? result
		: result[key] || result.data || [];
	return Array.isArray(list) ? list.length : 0;
}

export default function AdminOverview() {
	const [stats, setStats] = useState({
		bookings: "—",
		trips: "—",
		hotels: "—",
		reviews: "—",
	});
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	const loadStats = async () => {
		setLoading(true);
		setError("");
		try {
			const [bookingsRes, tripsRes, hotelsRes, reviewsRes] = await Promise.all([
				bookingsService.adminList({ page: 1, limit: 1 }),
				adminService.trips({ page: 1, limit: 1 }),
				adminService.hotels({ page: 1, limit: 1 }),
				adminService.reviews({ page: 1, limit: 1 }),
			]);

			setStats({
				bookings: getTotal(bookingsRes, "bookings"),
				trips: getTotal(tripsRes, "trips"),
				hotels: getTotal(hotelsRes, "hotels"),
				reviews: getTotal(reviewsRes, "reviews"),
			});
		} catch (err) {
			setError(err.message || "تعذر تحميل إحصائيات لوحة التحكم");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		loadStats();
	}, []);

	return (
		<div>
			<h1>نظرة عامة</h1>
			<p className="text-muted">
				ملخص سريع للرحلات والفنادق والحجوزات والتقييمات في النظام.
			</p>

			{error && (
				<div className="alert alert-danger" role="alert">
					{error}{" "}
					<button
						type="button"
						className="btn btn-sm btn-link"
						onClick={loadStats}
					>
						إعادة المحاولة
					</button>
				</div>
			)}

			{loading ? (
				<p className="py-4">جارٍ تحميل الإحصائيات…</p>
			) : (
				<div className="row g-3 mt-2">
					<div className="col-6 col-lg-3">
						<Link className="admin-stat" to="/admin/bookings">
							<span>الحجوزات</span>
							<strong>{stats.bookings}</strong>
						</Link>
					</div>
					<div className="col-6 col-lg-3">
						<Link className="admin-stat" to="/admin/trips">
							<span>الرحلات</span>
							<strong>{stats.trips}</strong>
						</Link>
					</div>
					<div className="col-6 col-lg-3">
						<Link className="admin-stat" to="/admin/hotels">
							<span>الفنادق</span>
							<strong>{stats.hotels}</strong>
						</Link>
					</div>
					<div className="col-6 col-lg-3">
						<Link className="admin-stat" to="/admin/reviews">
							<span>التقييمات</span>
							<strong>{stats.reviews}</strong>
						</Link>
					</div>
				</div>
			)}

			<div className="row g-3 mt-4">
				<div className="col-md-6">
					<Link to="/admin/trips" className="admin-tile bg-white">
						<div>
							<strong>إدارة الرحلات</strong>
							<div className="text-muted small">
								إضافة رحلات جديدة، تعديل البرامج اليومية، أو إخفاء رحلة
							</div>
						</div>
						<i className="bi bi-compass fs-4" />
					</Link>
				</div>
				<div className="col-md-6">
					<Link to="/admin/bookings" className="admin-tile bg-white">
						<div>
							<strong>متابعة الحجوزات</strong>
							<div className="text-muted small">
								مراجعة طلبات الحجز وتحديث حالتها للعملاء
							</div>
						</div>
						<i className="bi bi-calendar-check fs-4" />
					</Link>
				</div>
			</div>
		</div>
	);
}
