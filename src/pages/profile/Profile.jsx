import React from "react";
import { Navigate } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../context/AuthContext";

export default function Profile() {
	const { user, isAuthenticated } = useAuth();

	if (!isAuthenticated) {
		return <Navigate to="/login" replace />;
	}

	return (
		<PageHeader title="الملف الشخصي ورحلاتي">
			{user && (
				<div className="form-card mb-4">
					<p className="mb-2">
						<b>الاسم:</b> {user.fullName || user.name || user.nickname || "—"}
					</p>
					<p className="mb-0">
						<b>البريد الإلكتروني:</b> {user.email || "—"}
					</p>
				</div>
			)}

			<div className="empty-state">
				لا تتوفر حالياً خدمة عرض قائمة حجوزات العميل. يمكنك متابعة الحجز
				باستخدام رقم التأكيد.
			</div>
		</PageHeader>
	);
}
