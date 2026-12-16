import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { bookingsService } from "../../services/bookings";
import { authService } from "../../services/auth";

const STATUS_OPTIONS = ["New", "Contacted", "Confirmed", "Cancelled"];

const STATUS_LABELS = {
	New: "جديد",
	Contacted: "تم التواصل",
	Confirmed: "مؤكد",
	Cancelled: "ملغي",
};

export default function AdminBookingDetails() {
	const { id } = useParams();
	const [booking, setBooking] = useState(null);
	const [accountUser, setAccountUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	const loadBooking = async () => {
		setLoading(true);
		setError("");
		try {
			const res = await bookingsService.adminGet(id);
			const data = res.data || res.booking || res;
			setBooking(data);

			if (data?.userId) {
				try {
					const userData = await authService.user(data.userId);
					setAccountUser(userData);
				} catch {
					setAccountUser(null);
				}
			}
		} catch (err) {
			setError(err.message || "تعذر تحميل تفاصيل الحجز");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		loadBooking();
	}, [id]);

	const handleStatusChange = async (newStatus) => {
		setError("");
		setNotice("");
		try {
			await bookingsService.status(id, newStatus);
			setBooking({ ...booking, status: newStatus });
			setNotice("تم تحديث حالة الحجز بنجاح.");
		} catch (err) {
			setError(err.message || "تعذر تحديث حالة الحجز");
		}
	};

	if (loading) {
		return <p className="py-4">جارٍ تحميل تفاصيل الحجز…</p>;
	}

	if (error && !booking) {
		return (
			<div className="alert alert-danger mt-3" role="alert">
				{error}{" "}
				<Link to="/admin/bookings" className="btn btn-sm btn-link">
					العودة للحجوزات
				</Link>
			</div>
		);
	}

	if (!booking) {
		return null;
	}

	const createdDate = booking.createdAt
		? new Date(booking.createdAt).toLocaleString("ar-EG")
		: "—";

	return (
		<div>
			<div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
				<h1>تفاصيل الحجز #{booking.id || id}</h1>
				<Link to="/admin/bookings" className="btn btn-outline-secondary">
					العودة للقائمة
				</Link>
			</div>

			{notice && <div className="alert alert-success mt-3">{notice}</div>}
			{error && (
				<div className="alert alert-danger mt-3" role="alert">
					{error}
				</div>
			)}

			<div className="form-card bg-white mt-3">
				<div className="row g-3">
					<div className="col-md-6">
						<small className="text-muted">الاسم الكامل</small>
						<div>{booking.fullName || "—"}</div>
					</div>
					<div className="col-md-6">
						<small className="text-muted">البريد الإلكتروني</small>
						<div>{booking.email || "—"}</div>
					</div>
					<div className="col-md-6">
						<small className="text-muted">رقم الهاتف</small>
						<div>{booking.phone || "—"}</div>
					</div>
					<div className="col-md-6">
						<small className="text-muted">الرحلة</small>
						<div>
							{booking.trip?.title || "—"}
							{booking.trip?.price ? ` (${booking.trip.price} ج.م)` : ""}
						</div>
					</div>
					<div className="col-md-6">
						<small className="text-muted">تاريخ السفر</small>
						<div>{booking.travelDate || "—"}</div>
					</div>
					<div className="col-md-6">
						<small className="text-muted">عدد المسافرين</small>
						<div>{booking.travelersCount || "—"}</div>
					</div>
					<div className="col-md-6">
						<small className="text-muted">تاريخ الطلب</small>
						<div>{createdDate}</div>
					</div>
					<div className="col-md-6">
						<small className="text-muted">رقم المستخدم</small>
						<div>{booking.userId || "—"}</div>
					</div>
					<div className="col-12">
						<small className="text-muted">ملاحظات</small>
						<div>{booking.notes || "لا توجد ملاحظات"}</div>
					</div>
				</div>

				<label className="form-label mt-3" style={{ maxWidth: "300px" }}>
					حالة الحجز
					<select
						className="form-select mt-1"
						value={booking.status || "New"}
						onChange={(e) => handleStatusChange(e.target.value)}
					>
						{STATUS_OPTIONS.map((status) => (
							<option key={status} value={status}>
								{STATUS_LABELS[status]} ({status})
							</option>
						))}
					</select>
				</label>
			</div>

			{accountUser && (
				<div className="form-card bg-white mt-3">
					<h3 className="h5 mb-2">بيانات حساب العميل</h3>
					<div className="row g-3">
						<div className="col-md-4">
							<small className="text-muted">اسم المستخدم</small>
							<div>{accountUser.username || "—"}</div>
						</div>
						<div className="col-md-4">
							<small className="text-muted">الاسم المستعار</small>
							<div>{accountUser.nickname || "—"}</div>
						</div>
						<div className="col-md-4">
							<small className="text-muted">بريد الحساب</small>
							<div>{accountUser.email || "—"}</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
