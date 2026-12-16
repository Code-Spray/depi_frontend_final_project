import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
	const { user, isAuthenticated, isAdmin, logout } = useAuth();
	const [open, setOpen] = useState(false);
	const location = useLocation();
	const navigate = useNavigate();

	useEffect(() => {
		setOpen(false);
	}, [location.pathname]);

	const handleLogout = () => {
		setOpen(false);
		logout();
		navigate("/login");
	};

	const isLinkActive = (path) => {
		if (path === "/admin") return location.pathname === "/admin";
		return location.pathname.startsWith(path);
	};

	return (
		<>
			<header className="site-nav">
				<div className="container h-100 d-flex align-items-center justify-content-between">
					<button
						type="button"
						className="sidebar-toggle"
						aria-label="فتح القائمة"
						aria-expanded={open}
						onClick={() => setOpen(true)}
					>
						<i className="bi bi-list" />
					</button>

					<Link className="brand" to={isAdmin ? "/admin" : "/"}>
						<span className="brand-mark">س</span> سَفَر
						<span className="brand-dot">.</span>
					</Link>
				</div>
			</header>

			{open && (
				<div
					className="sidebar-backdrop"
					onClick={() => setOpen(false)}
					aria-hidden="true"
				/>
			)}

			<aside className={`site-sidebar ${open ? "open" : ""}`} aria-hidden={!open}>
				<div className="sidebar-header">
					<Link
						className="brand"
						to={isAdmin ? "/admin" : "/"}
						onClick={() => setOpen(false)}
					>
						<span className="brand-mark">س</span> سَفَر
						<span className="brand-dot">.</span>
					</Link>
					<button
						type="button"
						className="sidebar-close"
						aria-label="إغلاق القائمة"
						onClick={() => setOpen(false)}
					>
						<i className="bi bi-x-lg" />
					</button>
				</div>

				{isAdmin ? (
					<nav className="sidebar-links">
						<Link
							to="/admin"
							className={`sidebar-link ${isLinkActive("/admin") ? "active" : ""}`}
						>
							<i className="bi bi-speedometer2" /> نظرة عامة
						</Link>
						<Link
							to="/admin/bookings"
							className={`sidebar-link ${isLinkActive("/admin/bookings") ? "active" : ""}`}
						>
							<i className="bi bi-calendar-check" /> إدارة الحجوزات
						</Link>
						<Link
							to="/admin/trips"
							className={`sidebar-link ${isLinkActive("/admin/trips") ? "active" : ""}`}
						>
							<i className="bi bi-compass" /> إدارة الرحلات
						</Link>
						<Link
							to="/admin/hotels"
							className={`sidebar-link ${isLinkActive("/admin/hotels") ? "active" : ""}`}
						>
							<i className="bi bi-building" /> إدارة الفنادق
						</Link>
						<Link
							to="/admin/reviews"
							className={`sidebar-link ${isLinkActive("/admin/reviews") ? "active" : ""}`}
						>
							<i className="bi bi-star" /> إدارة التقييمات
						</Link>
					</nav>
				) : (
					<nav className="sidebar-links">
						<Link
							to="/trips"
							className={`sidebar-link ${isLinkActive("/trips") ? "active" : ""}`}
						>
							<i className="bi bi-compass" /> الرحلات
						</Link>
						<Link
							to="/about"
							className={`sidebar-link ${isLinkActive("/about") ? "active" : ""}`}
						>
							<i className="bi bi-info-circle" /> من نحن
						</Link>
						<Link
							to="/gallery"
							className={`sidebar-link ${isLinkActive("/gallery") ? "active" : ""}`}
						>
							<i className="bi bi-images" /> المعرض
						</Link>
						<Link
							to="/contact"
							className={`sidebar-link ${isLinkActive("/contact") ? "active" : ""}`}
						>
							<i className="bi bi-envelope" /> تواصل معنا
						</Link>
						<Link
							to="/faq"
							className={`sidebar-link ${isLinkActive("/faq") ? "active" : ""}`}
						>
							<i className="bi bi-question-circle" /> الأسئلة الشائعة
						</Link>
					</nav>
				)}

				<div className="sidebar-footer">
					{isAuthenticated ? (
						<>
							<Link to="/profile" className="sidebar-user">
								<i className="bi bi-person-circle" />
								<span>
									أهلاً،{" "}
									{user?.fullName ||
										user?.nickname ||
										user?.name ||
										user?.username ||
										"بك"}
								</span>
							</Link>

							{isAdmin ? (
								<Link to="/" className="btn btn-outline-dark btn-sm w-100">
									عرض الموقع
								</Link>
							) : (
								<Link
									to="/my-trips"
									className="btn btn-outline-dark btn-sm w-100"
								>
									رحلاتي
								</Link>
							)}

							<button
								type="button"
								className="btn btn-link btn-sm text-danger w-100"
								onClick={handleLogout}
							>
								خروج
							</button>
						</>
					) : (
						<>
							<Link to="/login" className="btn btn-outline-dark w-100">
								دخول
							</Link>
							<Link
								to="/signup"
								className="btn btn-primary rounded-pill w-100"
							>
								ابدأ رحلتك
							</Link>
						</>
					)}
				</div>
			</aside>
		</>
	);
}
