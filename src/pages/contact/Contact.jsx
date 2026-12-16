import React from "react";
import PageHeader from "../../components/PageHeader";
import "./Contact.css";

const contactMethods = [
	{
		icon: "bi-telephone-fill",
		label: "الهاتف",
		value: "+20 100 465 4259",
		href: "tel:+201004654259",
	},
	{
		icon: "bi-whatsapp",
		label: "واتساب",
		value: "+20 100 465 4259",
		href: "https://wa.me/201004654259",
	},
	{
		icon: "bi-envelope-fill",
		label: "البريد الإلكتروني",
		value: "marwanamr222333@gmail.com",
		href: "mailto:marwanamr222333@gmail.com",
	},
];

export default function Contact() {
	return (
		<PageHeader title="نحن هنا لمساعدتك">
			<p className="text-muted mt-3 col-lg-7">
				فريق سَفَر متاح للرد على استفساراتكم ومساعدتكم في تخطيط رحلتكم القادمة.
			</p>

			<div className="contact-cards">
				{contactMethods.map((item) => (
					<a
						key={item.label}
						href={item.href}
						target={item.href.startsWith("http") ? "_blank" : undefined}
						rel={item.href.startsWith("http") ? "noreferrer" : undefined}
					>
						<i className={`bi ${item.icon} fs-4`} />
						<div>
							<small className="text-muted d-block">{item.label}</small>
							<strong dir="ltr">{item.value}</strong>
						</div>
					</a>
				))}
			</div>

			<div className="empty-state mt-4">
				<div className="d-flex flex-column gap-2">
					<div>
						<i className="bi bi-geo-alt me-2" />
						<strong>العنوان:</strong> 14 شارع التحرير، وسط البلد، القاهرة، مصر
					</div>
					<div>
						<i className="bi bi-clock me-2" />
						<strong>ساعات العمل:</strong> يومياً من 9:00 صباحاً حتى 9:00 مساءً
					</div>
				</div>
			</div>
		</PageHeader>
	);
}
