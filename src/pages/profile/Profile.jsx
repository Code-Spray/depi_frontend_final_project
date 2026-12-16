import React, { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../services/auth";
import { bookingsService } from "../../services/bookings";
import "./Profile.css";

const DEFAULT_AVATAR =
	"data:image/svg+xml;utf8," +
	encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
			<rect width="120" height="120" rx="60" fill="#eaf2d4"/>
			<circle cx="60" cy="46" r="22" fill="#244f44"/>
			<path d="M22 106c4-21 20-32 38-32s34 11 38 32" fill="#244f44"/>
		</svg>`,
	);

const STATUS_META = {
	New: { label: "جديد", badgeClass: "bg-secondary-subtle text-dark" },
	Contacted: {
		label: "تم التواصل",
		badgeClass: "bg-info-subtle text-info-emphasis",
	},
	Confirmed: {
		label: "مؤكد",
		badgeClass: "bg-success-subtle text-success-emphasis",
	},
	Cancelled: {
		label: "ملغي",
		badgeClass: "bg-danger-subtle text-danger-emphasis",
	},
};

export default function Profile() {
	const { user, isAuthenticated } = useAuth();
	const [profile, setProfile] = useState(user);
	const [bookings, setBookings] = useState([]);
	const [bookingsLoading, setBookingsLoading] = useState(true);
	const [bookingsError, setBookingsError] = useState("");

	const loadBookings = () => {
		setBookingsLoading(true);
		setBookingsError("");
		bookingsService
			.list()
			.then((res) => {
				const list = Array.isArray(res) ? res : res.data || res.bookings || [];
				setBookings(list);
			})
			.catch((err) => {
				setBookingsError(err.message || "تعذر تحميل حجوزاتك.");
			})
			.finally(() => {
				setBookingsLoading(false);
			});
	};

	useEffect(() => {
		setProfile(user);
		const uid = user?.id || user?.userId;
		if (
			isAuthenticated &&
			uid &&
			(!user?.username || !user?.email || !user?.nickname)
		) {
			authService
				.user(uid)
				.then((data) => {
					if (data && (data.id || data.username)) {
						const merged = { ...user, ...data };
						setProfile(merged);
						localStorage.setItem("safar_user", JSON.stringify(merged));
					}
				})
				.catch(() => {
					// Keep existing user state if /users/:id fails
				});
		}
	}, [user, isAuthenticated]);

	useEffect(() => {
		if (!isAuthenticated) return;
		loadBookings();
	}, [isAuthenticated]);

	if (!isAuthenticated) {
		return <Navigate to="/login" replace />;
	}

	const displayUser = profile || user || {};
	const avatarSrc =
		displayUser.avatar ||
		displayUser.avatarUrl ||
		displayUser.image_url ||
		DEFAULT_AVATAR;
	const nickname =
		displayUser.nickname || displayUser.fullName || displayUser.name || "—";
	const roleLabel = displayUser.role === "admin" ? "مدير النظام" : "عميل";

	return (
		<PageHeader title="الملف الشخصي ورحلاتي">
			<div className="profile-client-card mb-5">
				<div className="profile-avatar-wrap">
					<img src={avatarSrc} alt={nickname} className="profile-avatar" />
					<span className="profile-role-badge">{roleLabel}</span>
				</div>

				<div className="profile-details">
					<div className="profile-detail-row">
						<span className="profile-detail-label">
							الاسم المستعار (Nickname)
						</span>
						<strong className="profile-detail-value">{nickname}</strong>
					</div>
					<div className="profile-detail-row">
						<span className="profile-detail-label">
							اسم المستخدم (Username)
						</span>
						<strong className="profile-detail-value" dir="ltr">
							{displayUser.username ? `@${displayUser.username}` : "—"}
						</strong>
					</div>
					<div className="profile-detail-row">
						<span className="profile-detail-label">البريد الإلكتروني</span>
						<strong className="profile-detail-value" dir="ltr">
							{displayUser.email || "—"}
						</strong>
					</div>
				</div>
			</div>

			<section className="mt-4">
				<div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
					<h2 className="h4 mb-0">حجوزاتي</h2>
					{!bookingsLoading && !bookingsError && (
						<span className="text-muted small">
							إجمالي الحجوزات: {bookings.length}
						</span>
					)}
				</div>

				{bookingsLoading ? (
					<div className="empty-state">جارٍ تحميل حجوزاتك…</div>
				) : bookingsError ? (
					<div className="alert alert-warning d-flex justify-content-between align-items-center flex-wrap gap-2">
						<span>{bookingsError}</span>
						<button
							type="button"
							onClick={loadBookings}
							className="btn btn-sm btn-dark rounded-pill px-3"
						>
							إعادة المحاولة
						</button>
					</div>
				) : !bookings.length ? (
					<div className="empty-state text-center">
						<p className="mb-3">لا توجد لديك حجوزات حتى الآن.</p>
						<Link to="/trips" className="btn btn-primary rounded-pill px-4">
							استكشف الرحلات
						</Link>
					</div>
				) : (
					<div className="d-grid gap-3">
						{bookings.map((booking) => {
							const statusInfo = STATUS_META[booking.status] || {
								label: booking.status || "—",
								badgeClass: "bg-secondary-subtle text-dark",
							};
							const trip = booking.trip || {};
							return (
								<div
									key={booking.id}
									className="border rounded-4 p-3 p-md-4 bg-white shadow-sm d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3"
								>
									<div className="d-flex align-items-start gap-3">
										{trip.image_url ? (
											<img
												src={trip.image_url}
												alt={trip.title || "صورة الرحلة"}
												className="rounded-3 flex-shrink-0"
												style={{ width: 88, height: 88, objectFit: "cover" }}
											/>
										) : (
											<div
												className="rounded-3 d-grid place-items-center flex-shrink-0"
												style={{
													width: 88,
													height: 88,
													background: "#eaf2d4",
													color: "#244f44",
												}}
											>
												<i className="bi bi-compass fs-3" />
											</div>
										)}

										<div>
											<div className="d-flex align-items-center flex-wrap gap-2 mb-1">
												<span className="text-muted small">
													حجز #{booking.id}
												</span>
												<span
													className={`badge rounded-pill px-3 py-1 ${statusInfo.badgeClass}`}
												>
													{statusInfo.label}
												</span>
											</div>

											<h3 className="h5 mb-1">
												{trip.id ? (
													<Link to={`/trips/${trip.id}`}>
														{trip.title || `رحلة #${trip.id}`}
													</Link>
												) : (
													trip.title || "رحلة"
												)}
											</h3>

											<div className="text-muted small d-flex flex-wrap gap-3">
												{trip.destination && (
													<span>
														<i className="bi bi-geo-alt me-1" />
														{trip.destination}
													</span>
												)}
												{booking.travelDate && (
													<span>
														<i className="bi bi-calendar-event me-1" />
														{booking.travelDate}
													</span>
												)}
												{booking.travelersCount && (
													<span>
														<i className="bi bi-people me-1" />
														{booking.travelersCount} مسافر
													</span>
												)}
												{trip.price && (
													<span>
														<i className="bi bi-tag me-1" />
														{Number(trip.price).toLocaleString("ar-EG")} ج.م
													</span>
												)}
											</div>

											{booking.notes && (
												<p className="text-muted small mb-0 mt-2">
													ملاحظات: {booking.notes}
												</p>
											)}
										</div>
									</div>

									<div className="d-flex flex-shrink-0">
										<Link
											to={`/booking-confirmation/${booking.id}`}
											className="btn btn-outline-dark rounded-pill px-4"
										>
											تفاصيل الحجز
										</Link>
									</div>
								</div>
							);
						})}
					</div>
				)}
			</section>
		</PageHeader>
	);
}
