import React from "react";
import PageHeader from "../../components/PageHeader";

export default function About() {
	return (
		<PageHeader
			title={
				<>
					السفر يفتح أبواباً <em>جديدة</em>
				</>
			}
		>
			<p className="text-muted mt-4 col-lg-7">
				نؤمن أن أجمل الحكايات تبدأ برحلة. نساعدك على اكتشاف العالم بخيارات
				مختارة واهتمام بالتفاصيل.
			</p>
		</PageHeader>
	);
}
