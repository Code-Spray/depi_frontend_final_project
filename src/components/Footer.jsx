import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
	return (
		<footer className="footer">
			<div className="container d-flex flex-wrap justify-content-between gap-3">
				<div>
					<Link className="brand text-white" to="/">
						سَفَر<span className="brand-dot">.</span>
					</Link>
					<p className="mt-3 text-white-50">نصنع لك ذكريات تدوم.</p>
				</div>

				<div className="d-flex gap-4 align-items-center">
					<Link to="/about">عن سَفَر</Link>
					<Link to="/contact">تواصل</Link>
					<Link to="/faq">الأسئلة الشائعة</Link>
				</div>

				<span className="text-white-50">© ٢٠٢٦ سَفَر للسياحة</span>
			</div>
		</footer>
	);
}
