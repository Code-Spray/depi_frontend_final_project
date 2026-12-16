import React from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import AdminOverview from "./AdminOverview";
import AdminBookings from "./AdminBookings";
import AdminBookingDetails from "./AdminBookingDetails";
import AdminTrips from "./AdminTrips";
import AdminHotels from "./AdminHotels";
import AdminReviews from "./AdminReviews";
import "./Admin.css";

const SECTION_TITLES = {
	bookings: "الحجوزات",
	trips: "الرحلات",
	hotels: "الفنادق",
	reviews: "التقييمات",
};

export default function Admin() {
	const location = useLocation();
	const parts = location.pathname.split("/").filter(Boolean);
	const currentSection = parts[1] || "";
	const detailId = parts[2] || "";
	const currentTitle = SECTION_TITLES[currentSection] || "نظرة عامة";

	return (
		<div className="admin-shell">
			<main className="admin-main container">
				<div className="admin-top">
					<span>
						لوحة التحكم / {currentTitle}
						{detailId ? ` / #${detailId}` : ""}
					</span>
					<Link to="/">عرض الموقع ↗</Link>
				</div>

				<Routes>
					<Route index element={<AdminOverview />} />
					<Route path="bookings" element={<AdminBookings />} />
					<Route path="bookings/:id" element={<AdminBookingDetails />} />
					<Route path="trips" element={<AdminTrips />} />
					<Route path="hotels" element={<AdminHotels />} />
					<Route path="reviews" element={<AdminReviews />} />
					<Route path="*" element={<Navigate to="/admin" replace />} />
				</Routes>
			</main>
		</div>
	);
}
