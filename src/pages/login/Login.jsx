import React from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
	const { login } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();

	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setBusy(true);
		setError("");

		try {
			const result = await login({ username, password }, false);
			const signedUser = result.user || result.data?.user || result.data;
			const isUserAdmin =
				(signedUser?.role || signedUser?.userType) === "admin";
			const destination =
				location.state?.from || (isUserAdmin ? "/admin" : "/trips");
			navigate(destination);
		} catch (err) {
			setError(err.message);
		} finally {
			setBusy(false);
		}
	};

	return (
		<main className="container page-space narrow">
			<span className="eyebrow">أهلاً بك في سَفَر</span>
			<h1>
				سجّل الدخول <em>للمتابعة</em>
			</h1>

			<form className="form-card" onSubmit={handleSubmit}>
				{error && <div className="alert alert-danger">{error}</div>}

				<label className="form-label">
					اسم المستخدم أو البريد الإلكتروني
					<input
						type="text"
						className="form-control mt-2"
						value={username}
						onChange={(e) => setUsername(e.target.value)}
						required
					/>
				</label>

				<label className="form-label">
					كلمة المرور
					<input
						type="password"
						className="form-control mt-2"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						required
					/>
				</label>

				<button className="btn btn-primary rounded-pill w-100" disabled={busy}>
					{busy ? "جارٍ المعالجة…" : "دخول"}
				</button>

				<div className="text-center mt-3">
					ليس لديك حساب؟ <Link to="/signup">أنشئ حساباً</Link>
				</div>
			</form>
		</main>
	);
}
