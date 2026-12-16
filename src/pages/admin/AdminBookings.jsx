import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { bookingsService } from "../../services/bookings";

const STATUS_OPTIONS = ["New", "Contacted", "Confirmed", "Cancelled"];

const STATUS_LABELS = {
	New: "جديد",
	Contacted: "تم التواصل",
	Confirmed: "مؤكد",
	Cancelled: "ملغي",
};

export default function AdminBookings() {
	const [bookings, setBookings] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState("");
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);

	const loadBookings = async (currentPage, currentStatus) => {
		setLoading(true);
		setError("");
		try {
			const res = await bookingsService.adminList({
				page: currentPage,
				limit: 10,
				status: currentStatus,
			});
			const list = Array.isArray(res) ? res : res.data || res.bookings || [];
			setBookings(list);
			setTotalPages(res.meta?.totalPages || 1);
		} catch (err) {
			setError(err.message || "تعذر تحميل الحجوزات");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		loadBookings(page, statusFilter);
	}, [page, statusFilter]);

	const handleStatusChange = async (bookingId, newStatus) => {
		setError("");
		setNotice("");
		try {
			await bookingsService.status(bookingId, newStatus);
			setNotice("تم تحديث حالة الحجز بنجاح.");
			loadBookings(page, statusFilter);
		} catch (err) {
			setError(err.message || "تعذر تحديث حالة الحجز");
		}
	};

	const filteredBookings = bookings.filter((item) => {
		const text = [
			item.id,
			item.full_name || item.fullName,
			item.email,
			item.phone,
			item.trip_title || item.trip?.title,
			item.status,
		]
			.filter(Boolean)
			.join(" ")
			.toLowerCase();
		return text.includes(search.toLowerCase());
	});

	return (
		<div>
			<h1>الحجوزات</h1>

			{notice && <div className="alert alert-success mt-3">{notice}</div>}
			{error && (
				<div className="alert alert-danger mt-3" role="alert">
					{error}{" "}
					<button
						type="button"
						className="btn btn-sm btn-link"
						onClick={() => loadBookings(page, statusFilter)}
					>
						إعادة المحاولة
					</button>
				</div>
			)}

			<div className="admin-tools">
				<input
					type="text"
					className="form-control"
					placeholder="ابحث بالاسم أو البريد أو الهاتف أو الرحلة"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
				/>
				<select
					className="form-select"
					value={statusFilter}
					onChange={(e) => {
						setStatusFilter(e.target.value);
						setPage(1);
					}}
				>
					<option value="">كل الحالات</option>
					{STATUS_OPTIONS.map((status) => (
						<option key={status} value={status}>
							{STATUS_LABELS[status]} ({status})
						</option>
					))}
				</select>
			</div>

			{loading ? (
				<p className="py-4">جارٍ تحميل الحجوزات…</p>
			) : (
				<div className="table-responsive mt-3">
					<table className="table align-middle">
						<thead>
							<tr>
								<th>رقم الحجز</th>
								<th>الاسم</th>
								<th>البريد</th>
								<th>الهاتف</th>
								<th>الرحلة</th>
								<th>المسافرون</th>
								<th>تاريخ السفر</th>
								<th>الحالة</th>
								<th>الإجراءات</th>
							</tr>
						</thead>
						<tbody>
							{filteredBookings.map((item) => {
								const id = item.id || item._id;
								const name = item.full_name || item.fullName || "—";
								const tripTitle = item.trip_title || item.trip?.title || "—";
								const travelers = item.travelers ?? item.travelersCount ?? "—";
								const date = item.preferred_date || item.travelDate || "—";

								return (
									<tr key={id}>
										<td>
											<Link
												to={`/admin/bookings/${id}`}
												className="btn btn-link p-0"
											>
												#{id}
											</Link>
										</td>
										<td>{name}</td>
										<td>{item.email || "—"}</td>
										<td>{item.phone || "—"}</td>
										<td>{tripTitle}</td>
										<td>{travelers}</td>
										<td>{date}</td>
										<td>
											<select
												className="form-select form-select-sm"
												value={item.status || "New"}
												onChange={(e) =>
													handleStatusChange(id, e.target.value)
												}
											>
												{STATUS_OPTIONS.map((status) => (
													<option key={status} value={status}>
														{STATUS_LABELS[status]}
													</option>
												))}
											</select>
										</td>
										<td>
											<Link
												to={`/admin/bookings/${id}`}
												className="btn btn-sm btn-outline-secondary"
											>
												التفاصيل
											</Link>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>

					{filteredBookings.length === 0 && (
						<div className="empty-state">لا توجد حجوزات مطابقة.</div>
					)}
				</div>
			)}

			{!loading && totalPages > 1 && (
				<div className="d-flex justify-content-center gap-2 mt-3">
					{Array.from({ length: totalPages }, (_, i) => (
						<button
							type="button"
							key={i}
							onClick={() => setPage(i + 1)}
							className={`page-btn ${page === i + 1 ? "selected" : ""}`}
						>
							{i + 1}
						</button>
					))}
				</div>
			)}
		</div>
	);
}
