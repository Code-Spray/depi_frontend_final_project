import React, { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/home/Home";

const Trips = lazy(() => import("./pages/trips/Trips"));
const TripDetails = lazy(() => import("./pages/trip-details/TripDetails"));
const Booking = lazy(() => import("./pages/booking/Booking"));
const BookingConfirmation = lazy(
	() => import("./pages/booking-confirmation/BookingConfirmation"),
);
const Profile = lazy(() => import("./pages/profile/Profile"));
const Login = lazy(() => import("./pages/login/Login"));
const Signup = lazy(() => import("./pages/signup/Signup"));
const About = lazy(() => import("./pages/about/About"));
const Gallery = lazy(() => import("./pages/gallery/Gallery"));
const Contact = lazy(() => import("./pages/contact/Contact"));
const Faq = lazy(() => import("./pages/faq/Faq"));
const Admin = lazy(() => import("./pages/admin/Admin"));
const NotFound = lazy(() => import("./pages/not-found/NotFound"));

function RouteFallback() {
	return (
		<main id="main-content" className="container page-space" aria-busy="true">
			<div className="skeleton" />
		</main>
	);
}

export default function App() {
	const { isAdmin } = useAuth();

	return (
		<>
			<Navbar />

			<Suspense fallback={<RouteFallback />}>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/trips" element={<Trips />} />
					<Route path="/trips/:id" element={<TripDetails />} />
					<Route path="/booking/:tripId" element={<Booking />} />
					<Route
						path="/booking-confirmation/:id"
						element={<BookingConfirmation />}
					/>
					<Route path="/profile" element={<Profile />} />
					<Route path="/my-trips" element={<Profile />} />
					<Route path="/about" element={<About />} />
					<Route path="/gallery" element={<Gallery />} />
					<Route path="/contact" element={<Contact />} />
					<Route path="/faq" element={<Faq />} />
					<Route path="/login" element={<Login />} />
					<Route path="/signup" element={<Signup />} />
					<Route
						path="/admin/*"
						element={isAdmin ? <Admin /> : <Navigate to="/login" replace />}
					/>
					<Route path="*" element={<NotFound />} />
				</Routes>
			</Suspense>

			<Footer />
		</>
	);
}
