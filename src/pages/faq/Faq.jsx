import React from "react";
import PageHeader from "../../components/PageHeader";
import "./Faq.css";

const faqItems = [
	[
		"كيف أحجز رحلة؟",
		"اختر الرحلة المناسبة ثم أرسل طلب الحجز من صفحة الرحلة.",
	],
	[
		"هل يتم تأكيد الحجز مباشرة؟",
		"يراجع فريقنا طلبك ويتواصل معك لتأكيد التفاصيل.",
	],
	[
		"هل يمكنني تعديل موعد السفر؟",
		"تواصل مع فريقنا لمراجعة الخيارات المتاحة.",
	],
];

export default function Faq() {
	return (
		<PageHeader title="أسئلة شائعة">
			<div className="accordion mt-4" id="faq">
				{faqItems.map(([question, answer], i) => (
					<div className="accordion-item" key={question}>
						<h2 className="accordion-header">
							<button
								className={`accordion-button ${i ? "collapsed" : ""}`}
								data-bs-toggle="collapse"
								data-bs-target={`#faq${i}`}
							>
								{question}
							</button>
						</h2>
						<div
							id={`faq${i}`}
							className={`accordion-collapse collapse ${i ? "" : "show"}`}
							data-bs-parent="#faq"
						>
							<div className="accordion-body">{answer}</div>
						</div>
					</div>
				))}
			</div>
		</PageHeader>
	);
}
