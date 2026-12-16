const base = (import.meta.env.VITE_API_BASE_URL || "")
	.trim()
	.replace(/\/$/, "");

export async function request(path, { method = "GET", body, auth = false } = {}) {
	if (!base) {
		throw new Error(
			"عنوان الـ API غير مضبوط. أضف VITE_API_BASE_URL في ملف .env (مثل http://localhost:3000) ثم أعد تشغيل Vite.",
		);
	}

	const token = localStorage.getItem("safar_token");
	let response;
	try {
		response = await fetch(`${base}${path}`, {
			method,
			headers: {
				"ngrok-skip-browser-warning": "true",
				...(body ? { "Content-Type": "application/json" } : {}),
				...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
			},
			...(body ? { body: JSON.stringify(body) } : {}),
		});
	} catch {
		throw new Error(
			`تعذر الاتصال بخادم الـ API على ${base}. تأكد من تشغيل الخادم واتصالك بالشبكة.`,
		);
	}

	const raw = await response.text();
	let payload = {};
	if (raw) {
		try {
			payload = JSON.parse(raw);
		} catch {
			payload = { message: raw.slice(0, 240) };
		}
	}

	if (
		typeof payload?.message === "string" &&
		/<!doctype html|<html/i.test(payload.message)
	) {
		throw new Error(
			`عنوان الـ API غير صحيح؛ أعاد الخادم صفحة HTML بدلاً من JSON (${base}${path}).`,
		);
	}

	if (!response.ok || payload?.status === "fail") {
		if (response.status === 401 && auth) {
			localStorage.removeItem("safar_token");
			localStorage.removeItem("safar_user");
			window.dispatchEvent(new Event("safar:session-expired"));
		}
		const message =
			payload?.message || `تعذر إكمال الطلب (${response.status})`;
		const err = new Error(message);
		err.status = response.status;
		throw err;
	}

	return payload;
}
