import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const publicLinks = [
	{ to: "/trips", label: "الرحلات", icon: "bi-compass" },
	{ to: "/about", label: "من نحن", icon: "bi-info-circle" },
	{ to: "/gallery", label: "المعرض", icon: "bi-images" },
	{ to: "/contact", label: "تواصل معنا", icon: "bi-envelope" },
	{ to: "/faq", label: "الأسئلة الشائعة", icon: "bi-question-circle" },
];

const adminLinks = [
	{ to: "/admin", label: "نظرة عامة", icon: "bi-speedometer2" },
	{ to: "/admin/bookings", label: "إدارة الحجوزات", icon: "bi-calendar-check" },
	{ to: "/admin/trips", label: "إدارة الرحلات", icon: "bi-compass" },
	{ to: "/admin/hotels", label: "إدارة الفنادق", icon: "bi-building" },
	{ to: "/admin/reviews", label: "إدارة التقييمات", icon: "bi-star" },
];

export default function Navbar() {
	const { user, isAuthenticated, isAdmin, logout } = useAuth();
	const [open, setOpen] = useState(false);
	const location = useLocation();
	const navigate = useNavigate();

	useEffect(() => {
		setOpen(false);
	}, [location.pathname]);

	useEffect(() => {
		if (!open) return;
		const onKeyDown = (e) => {
			if (e.key === "Escape") setOpen(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [open]);

	const handleLogout = () => {
		setOpen(false);
		logout();
		navigate("/login");
	};

	const isLinkActive = (path) => {
		if (path === "/admin") return location.pathname === "/admin";
		return location.pathname.startsWith(path);
	};

	const navItems = isAdmin ? adminLinks : publicLinks;
	const displayName =
		user?.fullName || user?.nickname || user?.name || user?.username || "بك";

	return (
		<>
			<a href="#main-content" className="skip-link">
				تخطي إلى المحتوى الرئيسي
			</a>

			<header className="site-nav">
				<div className="container h-100 d-flex align-items-center justify-content-between gap-3">
					<div className="d-flex align-items-center gap-3">
						<button
							type="button"
							className="sidebar-toggle d-lg-none"
							aria-label="فتح القائمة"
							aria-expanded={open}
							aria-controls="mobile-nav-drawer"
							onClick={() => setOpen(true)}
						>
							<i className="bi bi-list" aria-hidden="true" />
						</button>

						<Link className="brand" to={isAdmin ? "/admin" : "/"}>
							<span className="brand-mark" aria-hidden="true">
								س
							</span>
							<span>
								سَفَر<span className="brand-dot">.</span>
							</span>
						</Link>
					</div>

					<nav
						className="desktop-nav d-none d-lg-flex align-items-center gap-1"
						aria-label="التنقل الرئيسي"
					>
						{navItems.map((item) => {
							const active = isLinkActive(item.to);
							return (
								<Link
									key={item.to}
									to={item.to}
									className={`desktop-nav-link ${active ? "active" : ""}`}
									aria-current={active ? "page" : undefined}
								>
									{item.label}
								</Link>
							);
						})}
					</nav>

					<div className="d-none d-lg-flex align-items-center gap-2">
						{isAuthenticated ? (
							<>
								<Link to="/profile" className="nav-user-pill">
									<i className="bi bi-person-circle" aria-hidden="true" />
									<span>{displayName}</span>
								</Link>
								{isAdmin ? (
									<Link to="/" className="btn btn-outline-dark btn-sm px-3">
										عرض الموقع
									</Link>
								) : (
									<Link
										to="/my-trips"
										className="btn btn-outline-dark btn-sm px-3"
									>
										رحلاتي
									</Link>
								)}
								<button
									type="button"
									className="btn btn-sm nav-logout-btn"
									onClick={handleLogout}
								>
									خروج
								</button>
							</>
						) : (
							<>
								<Link to="/login" className="btn btn-outline-dark btn-sm px-3">
									دخول
								</Link>
								<Link
									to="/signup"
									className="btn btn-primary btn-sm rounded-pill px-4"
								>
									ابدأ رحلتك
								</Link>
							</>
						)}
					</div>
				</div>
			</header>

			{open && (
				<div
					className="sidebar-backdrop d-lg-none"
					onClick={() => setOpen(false)}
					aria-hidden="true"
				/>
			)}

			<aside
				id="mobile-nav-drawer"
				className={`site-sidebar d-lg-none ${open ? "open" : ""}`}
				aria-hidden={!open}
				aria-label="القائمة الجانبية"
			>
				<div className="sidebar-header">
					<Link
						className="brand"
						to={isAdmin ? "/admin" : "/"}
						onClick={() => setOpen(false)}
					>
						<span className="brand-mark" aria-hidden="true">
							س
						</span>
						<span>
							سَفَر<span className="brand-dot">.</span>
						</span>
					</Link>
					<button
						type="button"
						className="sidebar-close"
						aria-label="إغلاق القائمة"
						onClick={() => setOpen(false)}
					>
						<i className="bi bi-x-lg" aria-hidden="true" />
					</button>
				</div>

				<nav className="sidebar-links" aria-label="روابط الجوال">
					{navItems.map((item) => {
						const active = isLinkActive(item.to);
						return (
							<Link
								key={item.to}
								to={item.to}
								className={`sidebar-link ${active ? "active" : ""}`}
								aria-current={active ? "page" : undefined}
							>
								<i className={`bi ${item.icon}`} aria-hidden="true" />
								<span>{item.label}</span>
							</Link>
						);
					})}
				</nav>

				<div className="sidebar-footer">
					{isAuthenticated ? (
						<>
							<Link to="/profile" className="sidebar-user">
								<i className="bi bi-person-circle" aria-hidden="true" />
								<span>أهلاً، {displayName}</span>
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
