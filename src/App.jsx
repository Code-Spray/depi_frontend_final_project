import React from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ChatButton from "./components/ChatButton";
import { useAuth } from "./context/AuthContext";

import Home from "./pages/home/Home";
import Trips from "./pages/trips/Trips";
import TripDetails from "./pages/trip-details/TripDetails";
import Booking from "./pages/booking/Booking";
import BookingConfirmation from "./pages/booking-confirmation/BookingConfirmation";
import Profile from "./pages/profile/Profile";
import Login from "./pages/login/Login";
import Signup from "./pages/signup/Signup";
import About from "./pages/about/About";
import Gallery from "./pages/gallery/Gallery";
import Contact from "./pages/contact/Contact";
import Faq from "./pages/faq/Faq";
import Admin from "./pages/admin/Admin";
import Chat from "./pages/chat/Chat";
import NotFound from "./pages/not-found/NotFound";

export default function App() {
	const { isAdmin } = useAuth();
	const { pathname } = useLocation();
	const isChatPage = pathname === "/chat";

	return (
		<>
			<Navbar />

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
				<Route path="/chat" element={<Chat />} />
				<Route
					path="/admin/*"
					element={isAdmin ? <Admin /> : <Navigate to="/login" replace />}
				/>
				<Route path="*" element={<NotFound />} />
			</Routes>

			{!isChatPage && <Footer />}
			<ChatButton />
		</>
	);
}
