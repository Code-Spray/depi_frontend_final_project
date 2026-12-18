import React, { useEffect, useState } from "react";
import { adminService } from "../../services/admin";

export default function AdminReviews() {
	const [reviews, setReviews] = useState([]);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	const [search, setSearch] = useState("");
	const [visibleFilter, setVisibleFilter] = useState("");
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);

	const loadReviews = async (currentPage, currentFilter) => {
		setError("");
		try {
			const res = await adminService.reviews({
				page: currentPage,
				limit: 10,
				isVisible: currentFilter,
			});
			setReviews(res.data);
			setTotalPages(res.meta.totalPages);
		} catch (err) {
			setError(err.message || "تعذر تحميل التقييمات");
		}
	};

	useEffect(() => {
		loadReviews(page, visibleFilter);
	}, [page, visibleFilter]);

	const handleToggleVisibility = async (review) => {
		setError("");
		setNotice("");
		try {
			await adminService.reviewVisibility(review.id, !review.is_visible);
			setNotice("تم تحديث حالة ظهور التقييم.");
			loadReviews(page, visibleFilter);
		} catch (err) {
			setError(err.message || "تعذر تحديث حالة الظهور");
		}
	};

	const handleDelete = async (id) => {
		if (!window.confirm("هل أنت متأكد من حذف هذا التقييم نهائياً؟")) return;
		setError("");
		setNotice("");
		try {
			await adminService.deleteReview(id);
			setNotice("تم حذف التقييم.");
			loadReviews(page, visibleFilter);
		} catch (err) {
			setError(err.message || "تعذر حذف التقييم");
		}
	};

	const filteredReviews = reviews.filter((review) => {
		const text = [review.reviewer_name, review.trip_title, review.comment]
			.filter(Boolean)
			.join(" ")
			.toLowerCase();
		return text.includes(search.toLowerCase());
	});

	return (
		<div>
			<h1>التقييمات</h1>

			{notice && <div className="alert alert-success mt-3">{notice}</div>}
			{error && (
				<div className="alert alert-danger mt-3" role="alert">
					{error}{" "}
					<button
						type="button"
						className="btn btn-sm btn-link"
						onClick={() => loadReviews(page, visibleFilter)}
					>
						إعادة المحاولة
					</button>
				</div>
			)}

			<div className="admin-tools">
				<input
					type="text"
					className="form-control"
					placeholder="ابحث باسم المقيّم أو الرحلة أو التعليق"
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
					<option value="">كل التقييمات</option>
					<option value="true">الظاهرة فقط</option>
					<option value="false">المخفية فقط</option>
				</select>
			</div>

			<div className="table-responsive mt-3">
				<table className="table align-middle">
					<thead>
						<tr>
							<th>المقيّم</th>
							<th>الرحلة</th>
							<th>التقييم</th>
							<th>التعليق</th>
							<th>الظهور</th>
							<th>الإجراءات</th>
						</tr>
					</thead>
					<tbody>
						{filteredReviews.map((review) => (
							<tr key={review.id}>
								<td>{review.reviewer_name}</td>
								<td>{review.trip_title}</td>
								<td>{review.rating} ★</td>
								<td className="review-comment">{review.comment}</td>
								<td>
									<span
										className={`badge ${
											review.is_visible
												? "bg-success-subtle text-success-emphasis"
												: "bg-secondary-subtle text-dark"
										}`}
									>
										{review.is_visible ? "ظاهر" : "مخفي"}
									</span>
								</td>
								<td>
									<div className="d-flex gap-1 text-nowrap">
										<button
											type="button"
											className="btn btn-sm btn-outline-secondary"
											onClick={() => handleToggleVisibility(review)}
										>
											{review.is_visible ? "إخفاء" : "إظهار"}
										</button>
										<button
											type="button"
											className="btn btn-sm btn-outline-danger"
											onClick={() => handleDelete(review.id)}
										>
											حذف
										</button>
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>

				{filteredReviews.length === 0 && (
					<div className="empty-state">لا توجد تقييمات مطابقة.</div>
				)}
			</div>

			{totalPages > 1 && (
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
