import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
	return (
		<footer className="footer">
			<div className="container d-flex flex-wrap justify-content-between align-items-center gap-4">
				<div>
					<Link className="brand text-white" to="/">
						سَفَر<span className="brand-dot">.</span>
					</Link>
					<p className="footer-tagline mb-0 mt-2">
						رحلات منظمة بتفاصيل واضحة، من الحجز وحتى العودة.
					</p>
				</div>

				<nav className="footer-links d-flex flex-wrap gap-3 align-items-center" aria-label="روابط التذييل">
					<Link to="/trips">الرحلات</Link>
					<Link to="/about">عن سَفَر</Link>
					<Link to="/gallery">المعرض</Link>
					<Link to="/contact">تواصل</Link>
					<Link to="/faq">الأسئلة الشائعة</Link>
				</nav>

				<span className="footer-copy">© ٢٠٢٦ سَفَر للسياحة</span>
			</div>
		</footer>
	);
}
