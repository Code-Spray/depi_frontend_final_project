import React, { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
	const { login } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();
	const errorRef = useRef(null);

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
			requestAnimationFrame(() => errorRef.current?.focus());
		} finally {
			setBusy(false);
		}
	};

	return (
		<main id="main-content" className="container page-space narrow">
			<h1>
				سجّل الدخول <em>للمتابعة</em>
			</h1>

			<form className="form-card" onSubmit={handleSubmit}>
				{error && (
					<div ref={errorRef} className="alert alert-danger mb-0" role="alert" tabIndex={-1}>
						{error}
					</div>
				)}

				<div>
					<label htmlFor="login-username" className="form-label mb-1 fw-semibold">
						اسم المستخدم أو البريد الإلكتروني
					</label>
					<input
						id="login-username"
						type="text"
						className="form-control mt-1"
						autoComplete="username"
						value={username}
						onChange={(e) => setUsername(e.target.value)}
						required
					/>
				</div>

				<div>
					<label htmlFor="login-password" className="form-label mb-1 fw-semibold">
						كلمة المرور
					</label>
					<input
						id="login-password"
						type="password"
						className="form-control mt-1"
						autoComplete="current-password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						required
					/>
				</div>

				<button type="submit" className="btn btn-primary rounded-pill w-100" disabled={busy}>
					{busy ? "جارٍ المعالجة…" : "دخول"}
				</button>

				<div className="text-center mt-2">
					ليس لديك حساب؟ <Link to="/signup" className="fw-semibold text-decoration-underline">أنشئ حساباً</Link>
				</div>
			</form>
		</main>
	);
}
