import React, { useEffect, useState } from "react";
import { adminService } from "../../services/admin";

const EMPTY_HOTEL = {
	name: "",
	city: "",
	country: "",
	address: "",
	stars: "",
	imageUrl: "",
	description: "",
};

export default function AdminHotels() {
	const [hotels, setHotels] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);

	const [modalOpen, setModalOpen] = useState(false);
	const [editId, setEditId] = useState(null);
	const [form, setForm] = useState(EMPTY_HOTEL);
	const [saving, setSaving] = useState(false);

	const loadHotels = async (currentPage) => {
		setLoading(true);
		setError("");
		try {
			const res = await adminService.hotels({ page: currentPage, limit: 10 });
			const list = Array.isArray(res) ? res : res.data || res.hotels || [];
			setHotels(list);
			setTotalPages(res.meta?.totalPages || 1);
		} catch (err) {
			setError(err.message || "تعذر تحميل الفنادق");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		loadHotels(page);
	}, [page]);

	const openAddModal = () => {
		setEditId(null);
		setForm(EMPTY_HOTEL);
		setModalOpen(true);
	};

	const openEditModal = (hotel) => {
		setEditId(hotel.id || hotel._id);
		setForm({
			name: hotel.name || "",
			city: hotel.city || "",
			country: hotel.country || "",
			address: hotel.address || "",
			stars: hotel.stars ?? "",
			imageUrl: hotel.imageUrl ?? hotel.image_url ?? "",
			description: hotel.description || "",
		});
		setModalOpen(true);
	};

	const closeModal = () => {
		setModalOpen(false);
		setEditId(null);
	};

	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		setError("");
		setNotice("");

		const payload = {
			name: form.name.trim(),
			city: form.city.trim() || null,
			country: form.country.trim() || null,
			address: form.address.trim() || null,
			stars: form.stars ? Number(form.stars) : null,
			imageUrl: form.imageUrl.trim() || null,
			description: form.description.trim() || null,
		};

		try {
			await adminService.saveHotel(editId, payload);
			setNotice(editId ? "تم تحديث الفندق بنجاح." : "تم إضافة الفندق بنجاح.");
			closeModal();
			loadHotels(page);
		} catch (err) {
			setError(err.message || "تعذر حفظ الفندق");
		} finally {
			setSaving(false);
		}
	};

	const handleDelete = async (id) => {
		if (!window.confirm("هل أنت متأكد من حذف هذا الفندق؟")) return;
		setError("");
		setNotice("");
		try {
			await adminService.deleteHotel(id);
			setNotice("تم حذف الفندق.");
			loadHotels(page);
		} catch (err) {
			setError(err.message || "تعذر حذف الفندق");
		}
	};

	const filteredHotels = hotels.filter((hotel) => {
		const text = [hotel.name, hotel.city, hotel.country, hotel.address]
			.filter(Boolean)
			.join(" ")
			.toLowerCase();
		return text.includes(search.toLowerCase());
	});

	return (
		<div>
			<h1>الفنادق</h1>

			{notice && <div className="alert alert-success mt-3">{notice}</div>}
			{error && (
				<div className="alert alert-danger mt-3" role="alert">
					{error}{" "}
					<button
						type="button"
						className="btn btn-sm btn-link"
						onClick={() => loadHotels(page)}
					>
						إعادة المحاولة
					</button>
				</div>
			)}

			<div className="admin-tools">
				<input
					type="text"
					className="form-control"
					placeholder="ابحث باسم الفندق أو المدينة أو الدولة"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
				/>
				<button
					type="button"
					className="btn btn-primary text-nowrap"
					onClick={openAddModal}
				>
					إضافة فندق +
				</button>
			</div>

			{loading ? (
				<p className="py-4">جارٍ تحميل الفنادق…</p>
			) : (
				<div className="table-responsive mt-3">
					<table className="table align-middle">
						<thead>
							<tr>
								<th>الفندق</th>
								<th>المدينة</th>
								<th>الدولة</th>
								<th>العنوان</th>
								<th>النجوم</th>
								<th>الإجراءات</th>
							</tr>
						</thead>
						<tbody>
							{filteredHotels.map((hotel) => {
								const id = hotel.id || hotel._id;
								return (
									<tr key={id}>
										<td>{hotel.name}</td>
										<td>{hotel.city || "—"}</td>
										<td>{hotel.country || "—"}</td>
										<td>{hotel.address || "—"}</td>
										<td>{hotel.stars ? `${hotel.stars} ★` : "—"}</td>
										<td>
											<div className="d-flex gap-1 text-nowrap">
												<button
													type="button"
													className="btn btn-sm btn-outline-secondary"
													onClick={() => openEditModal(hotel)}
												>
													تعديل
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

					{filteredHotels.length === 0 && (
						<div className="empty-state">لا توجد فنادق مطابقة.</div>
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
						<h2>{editId ? "تعديل فندق" : "إضافة فندق جديد"}</h2>

						<form onSubmit={handleSave}>
							<div className="form-grid">
								<label className="form-label">
									اسم الفندق *
									<input
										type="text"
										className="form-control mt-1"
										required
										maxLength={150}
										value={form.name}
										onChange={(e) =>
											setForm({ ...form, name: e.target.value })
										}
									/>
								</label>

								<label className="form-label">
									المدينة
									<input
										type="text"
										className="form-control mt-1"
										maxLength={100}
										value={form.city}
										onChange={(e) =>
											setForm({ ...form, city: e.target.value })
										}
									/>
								</label>

								<label className="form-label">
									الدولة
									<input
										type="text"
										className="form-control mt-1"
										maxLength={100}
										value={form.country}
										onChange={(e) =>
											setForm({ ...form, country: e.target.value })
										}
									/>
								</label>

								<label className="form-label">
									عدد النجوم
									<select
										className="form-select mt-1"
										value={form.stars}
										onChange={(e) =>
											setForm({ ...form, stars: e.target.value })
										}
									>
										<option value="">بدون تحديد</option>
										<option value="1">1 نجمة</option>
										<option value="2">2 نجوم</option>
										<option value="3">3 نجوم</option>
										<option value="4">4 نجوم</option>
										<option value="5">5 نجوم</option>
									</select>
								</label>

								<label className="form-label">
									العنوان
									<input
										type="text"
										className="form-control mt-1"
										maxLength={1000}
										value={form.address}
										onChange={(e) =>
											setForm({ ...form, address: e.target.value })
										}
									/>
								</label>

								<label className="form-label">
									رابط الصورة
									<input
										type="url"
										className="form-control mt-1"
										maxLength={2000}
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
										maxLength={5000}
										value={form.description}
										onChange={(e) =>
											setForm({ ...form, description: e.target.value })
										}
									/>
								</label>
							</div>

							<button
								type="submit"
								disabled={saving}
								className="btn btn-primary w-100 mt-3"
							>
								{saving ? "جارٍ الحفظ…" : "حفظ الفندق"}
							</button>
						</form>
					</div>
				</div>
			)}
		</div>
	);
}
