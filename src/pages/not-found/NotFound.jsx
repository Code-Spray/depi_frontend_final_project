import React from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader";

export default function NotFound() {
	return (
		<PageHeader title="هذه الصفحة غير موجودة">
			<Link to="/" className="btn btn-primary rounded-pill">
				العودة للرئيسية
			</Link>
		</PageHeader>
	);
}
