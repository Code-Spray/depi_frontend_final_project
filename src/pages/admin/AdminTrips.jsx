import React, { useEffect, useState } from "react";
import { adminService } from "../../services/admin";

const EMPTY_TRIP = {
	title: "",
	destination: "",
	description: "",
	price: "",
	durationDays: "",
	imageUrl: "",
	hotelId: "",
	isVisible: true,
	itinerary: [],
};

export default function AdminTrips() {
	const [trips, setTrips] = useState([]);
	const [hotels, setHotels] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	const [search, setSearch] = useState("");
	const [visibleFilter, setVisibleFilter] = useState("");
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);

	const [modalOpen, setModalOpen] = useState(false);
	const [editId, setEditId] = useState(null);
	const [form, setForm] = useState(EMPTY_TRIP);
	const [saving, setSaving] = useState(false);

	const loadTrips = async (currentPage, currentFilter) => {
		setLoading(true);
		setError("");
		try {
			const res = await adminService.trips({
				page: currentPage,
				limit: 10,
				isVisible: currentFilter,
			});
			const list = Array.isArray(res) ? res : res.data || res.trips || [];
			setTrips(list);
			setTotalPages(res.meta?.totalPages || 1);
		} catch (err) {
			setError(err.message || "تعذر تحميل الرحلات");
		} finally {
			setLoading(false);
		}
	};

	const loadHotels = async () => {
		try {
			const res = await adminService.hotels({ page: 1, limit: 100 });
			const list = Array.isArray(res) ? res : res.data || res.hotels || [];
			setHotels(list);
		} catch {
			setHotels([]);
		}
	};

	useEffect(() => {
		loadHotels();
	}, []);

	useEffect(() => {
		loadTrips(page, visibleFilter);
	}, [page, visibleFilter]);

	const openAddModal = () => {
		setEditId(null);
		setForm(EMPTY_TRIP);
		setModalOpen(true);
	};

	const openEditModal = (trip) => {
		const id = trip.id || trip._id;
		const rawItinerary = trip.itinerary || trip.days || [];
		const formattedItinerary = rawItinerary.map((day, index) => ({
			dayNumber: day.dayNumber ?? day.day_number ?? index + 1,
			title: day.title || "",
			description: day.description || "",
		}));

		setEditId(id);
		setForm({
			title: trip.title || "",
			destination: trip.destination || "",
			description: trip.description || "",
			price: trip.price ?? "",
			durationDays: trip.durationDays ?? trip.duration_days ?? "",
			imageUrl: trip.imageUrl ?? trip.image_url ?? "",
			hotelId: trip.hotelId ?? trip.hotel_id ?? "",
			isVisible: (trip.isVisible ?? trip.is_visible) !== false,
			itinerary: formattedItinerary,
		});
		setModalOpen(true);
	};

	const closeModal = () => {
		setModalOpen(false);
		setEditId(null);
	};

	const handleAddDay = () => {
		const nextDayNumber = form.itinerary.length + 1;
		setForm({
			...form,
			itinerary: [
				...form.itinerary,
				{ dayNumber: nextDayNumber, title: "", description: "" },
			],
		});
	};

	const handleDayChange = (index, field, value) => {
		const updated = form.itinerary.map((day, i) => {
			if (i !== index) return day;
			return { ...day, [field]: value };
		});
		setForm({ ...form, itinerary: updated });
	};

	const handleRemoveDay = (index) => {
		const updated = form.itinerary.filter((_, i) => i !== index);
		setForm({ ...form, itinerary: updated });
	};

	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		setError("");
		setNotice("");

		const payload = {
			title: form.title.trim(),
			destination: form.destination.trim(),
			description: form.description.trim(),
			price: Number(form.price),
			durationDays: Number(form.durationDays),
			imageUrl: form.imageUrl.trim() || null,
			hotelId: form.hotelId ? Number(form.hotelId) : null,
			isVisible: form.isVisible,
			itinerary: form.itinerary.map((day) => ({
				dayNumber: Number(day.dayNumber),
				title: day.title.trim(),
				description: day.description.trim(),
			})),
		};

		try {
			await adminService.saveTrip(editId, payload);
			setNotice(editId ? "تم تحديث الرحلة بنجاح." : "تم إضافة الرحلة بنجاح.");
			closeModal();
			loadTrips(page, visibleFilter);
		} catch (err) {
			setError(err.message || "تعذر حفظ الرحلة");
		} finally {
			setSaving(false);
		}
	};

	const handleToggleVisibility = async (trip) => {
		const id = trip.id || trip._id;
		const currentlyVisible = (trip.isVisible ?? trip.is_visible) !== false;
		setError("");
		setNotice("");
		try {
			await adminService.visibility(id, !currentlyVisible);
			setNotice("تم تحديث حالة ظهور الرحلة.");
			loadTrips(page, visibleFilter);
		} catch (err) {
			setError(err.message || "تعذر تحديث حالة الظهور");
		}
	};

	const handleDelete = async (id) => {
		if (!window.confirm("هل أنت متأكد من حذف هذه الرحلة نهائياً؟")) return;
		setError("");
		setNotice("");
		try {
			await adminService.deleteTrip(id);
			setNotice("تم حذف الرحلة.");
			loadTrips(page, visibleFilter);
		} catch (err) {
			setError(err.message || "تعذر حذف الرحلة");
		}
	};

	const getHotelName = (hotelId) => {
		if (!hotelId) return "—";
		const found = hotels.find((h) => String(h.id || h._id) === String(hotelId));
		return found ? found.name : `#${hotelId}`;
	};

	const filteredTrips = trips.filter((trip) => {
		const text = [trip.id, trip.title, trip.destination]
			.filter(Boolean)
			.join(" ")
			.toLowerCase();
		return text.includes(search.toLowerCase());
	});

	return (
		<div>
			<h1>الرحلات</h1>

			{notice && <div className="alert alert-success mt-3">{notice}</div>}
			{error && (
				<div className="alert alert-danger mt-3" role="alert">
					{error}{" "}
					<button
						type="button"
						className="btn btn-sm btn-link"
						onClick={() => loadTrips(page, visibleFilter)}
					>
						إعادة المحاولة
					</button>
				</div>
			)}

			<div className="admin-tools">
				<input
					type="text"
					className="form-control"
					placeholder="ابحث بالعنوان أو الوجهة"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
				/>
				<select
					className="form-select"
					value={visibleFilter}
					onChange={(e) => {
						setVisibleFilter(e.target.value);
						setPage(1);
					}}
				>
					<option value="">كل الرحلات</option>
					<option value="true">الظاهرة فقط</option>
					<option value="false">المخفية فقط</option>
				</select>
				<button
					type="button"
					className="btn btn-primary text-nowrap"
					onClick={openAddModal}
				>
					إضافة رحلة +
				</button>
			</div>

			{loading ? (
				<p className="py-4">جارٍ تحميل الرحلات…</p>
			) : (
				<div className="table-responsive mt-3">
					<table className="table align-middle">
						<thead>
							<tr>
								<th>الرحلة</th>
								<th>الوجهة</th>
								<th>السعر</th>
								<th>الأيام</th>
								<th>الفندق</th>
								<th>الظهور</th>
								<th>الإجراءات</th>
							</tr>
						</thead>
						<tbody>
							{filteredTrips.map((trip) => {
								const id = trip.id || trip._id;
								const isVisible = (trip.isVisible ?? trip.is_visible) !== false;
								const duration = trip.durationDays ?? trip.duration_days;
								const hotelId = trip.hotelId ?? trip.hotel_id;

								return (
									<tr key={id}>
										<td>{trip.title}</td>
										<td>{trip.destination}</td>
										<td>{trip.price} ج.م</td>
										<td>{duration}</td>
										<td>{getHotelName(hotelId)}</td>
										<td>
											<span
												className={`badge ${
													isVisible
														? "bg-success-subtle text-success-emphasis"
														: "bg-secondary-subtle text-dark"
												}`}
											>
												{isVisible ? "ظاهر" : "مخفي"}
											</span>
										</td>
										<td>
											<div className="d-flex gap-1 text-nowrap">
												<button
													type="button"
													className="btn btn-sm btn-outline-secondary"
													onClick={() => openEditModal(trip)}
												>
													تعديل
												</button>
												<button
													type="button"
													className="btn btn-sm btn-outline-secondary"
													onClick={() => handleToggleVisibility(trip)}
												>
													{isVisible ? "إخفاء" : "إظهار"}
												</button>
												<button
													type="button"
													className="btn btn-sm btn-outline-danger"
													onClick={() => handleDelete(id)}
												>
													حذف
												</button>
											</div>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>

					{filteredTrips.length === 0 && (
						<div className="empty-state">لا توجد رحلات مطابقة.</div>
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

			{modalOpen && (
				<div className="admin-modal-backdrop" onClick={closeModal}>
					<div className="admin-modal" onClick={(e) => e.stopPropagation()}>
						<button
							type="button"
							className="modal-close"
							onClick={closeModal}
							aria-label="إغلاق"
						>
							×
						</button>
						<h2>{editId ? "تعديل رحلة" : "إضافة رحلة جديدة"}</h2>

						<form onSubmit={handleSave}>
							<div className="form-grid">
								<label className="form-label">
									عنوان الرحلة *
									<input
										type="text"
										className="form-control mt-1"
										required
										maxLength={200}
										value={form.title}
										onChange={(e) =>
											setForm({ ...form, title: e.target.value })
										}
									/>
								</label>

								<label className="form-label">
									الوجهة *
									<input
										type="text"
										className="form-control mt-1"
										required
										maxLength={150}
										value={form.destination}
										onChange={(e) =>
											setForm({ ...form, destination: e.target.value })
										}
									/>
								</label>

								<label className="form-label">
									السعر *
									<input
										type="number"
										className="form-control mt-1"
										required
										min={0}
										step="any"
										value={form.price}
										onChange={(e) =>
											setForm({ ...form, price: e.target.value })
										}
									/>
								</label>

								<label className="form-label">
									المدة بالأيام *
									<input
										type="number"
										className="form-control mt-1"
										required
										min={1}
										value={form.durationDays}
										onChange={(e) =>
											setForm({ ...form, durationDays: e.target.value })
										}
									/>
								</label>

								<label className="form-label">
									الفندق (اختياري)
									<select
										className="form-select mt-1"
										value={form.hotelId}
										onChange={(e) =>
											setForm({ ...form, hotelId: e.target.value })
										}
									>
										<option value="">بدون فندق مرتبط</option>
										{hotels.map((hotel) => (
											<option
												key={hotel.id || hotel._id}
												value={hotel.id || hotel._id}
											>
												{hotel.name}
												{hotel.city ? ` — ${hotel.city}` : ""}
											</option>
										))}
									</select>
								</label>

								<label className="form-label">
									رابط الصورة (اختياري)
									<input
										type="url"
										className="form-control mt-1"
										value={form.imageUrl}
										onChange={(e) =>
											setForm({ ...form, imageUrl: e.target.value })
										}
									/>
								</label>

								<label className="form-label">
									الوصف
									<textarea
										className="form-control mt-1"
										rows={3}
										value={form.description}
										onChange={(e) =>
											setForm({ ...form, description: e.target.value })
										}
									/>
								</label>
							</div>

							<div className="mt-3">
								<label className="d-flex align-items-center gap-2">
									<input
										type="checkbox"
										checked={form.isVisible}
										onChange={(e) =>
											setForm({ ...form, isVisible: e.target.checked })
										}
									/>
									<span>إظهار الرحلة للعملاء</span>
								</label>
							</div>

							<div className="mt-4">
								<div className="d-flex justify-content-between align-items-center mb-2">
									<strong>برنامج الأيام (Itinerary)</strong>
									<button
										type="button"
										className="btn btn-sm btn-outline-primary"
										onClick={handleAddDay}
									>
										+ إضافة يوم
									</button>
								</div>

								{form.itinerary.length === 0 && (
									<p className="text-muted small">
										لا توجد أيام مضافة بعد. اضغط "إضافة يوم" لإضافة برنامج
										الرحلة.
									</p>
								)}

								{form.itinerary.map((day, index) => (
									<div
										key={index}
										className="border rounded p-2 mb-2 bg-light"
									>
										<div className="row g-2 align-items-center">
											<div className="col-3 col-sm-2">
												<input
													type="number"
													className="form-control form-control-sm"
													min={1}
													required
													placeholder="اليوم"
													value={day.dayNumber}
													onChange={(e) =>
														handleDayChange(
															index,
															"dayNumber",
															e.target.value,
														)
													}
												/>
											</div>
											<div className="col-9 col-sm-8">
												<input
													type="text"
													className="form-control form-control-sm"
													required
													maxLength={200}
													placeholder="عنوان اليوم (مثال: الوصول والتسكين)"
													value={day.title}
													onChange={(e) =>
														handleDayChange(index, "title", e.target.value)
													}
												/>
											</div>
											<div className="col-12 col-sm-2 text-end">
												<button
													type="button"
													className="btn btn-sm btn-outline-danger w-100"
													onClick={() => handleRemoveDay(index)}
												>
													حذف
												</button>
											</div>
											<div className="col-12">
												<input
													type="text"
													className="form-control form-control-sm"
													placeholder="تفاصيل اليوم (اختياري)"
													value={day.description}
													onChange={(e) =>
														handleDayChange(
															index,
															"description",
															e.target.value,
														)
													}
												/>
											</div>
										</div>
									</div>
								))}
							</div>

							<button
								type="submit"
								disabled={saving}
								className="btn btn-primary w-100 mt-3"
							>
								{saving ? "جارٍ الحفظ…" : "حفظ الرحلة"}
							</button>
						</form>
					</div>
				</div>
			)}
		</div>
	);
}
