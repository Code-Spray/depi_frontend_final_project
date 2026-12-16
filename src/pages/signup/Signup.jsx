import React, { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Signup() {
	const { login } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();
	const errorRef = useRef(null);

	const [nickname, setNickname] = useState("");
	const [username, setUsername] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setBusy(true);
		setError("");

		try {
			const result = await login({ nickname, username, email, password }, true);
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
				أنشئ حسابك <em>للمتابعة</em>
			</h1>

			<form className="form-card" onSubmit={handleSubmit}>
				{error && (
					<div ref={errorRef} className="alert alert-danger mb-0" role="alert" tabIndex={-1}>
						{error}
					</div>
				)}

				<div>
					<label htmlFor="signup-nickname" className="form-label mb-1 fw-semibold">
						الاسم المعروض
					</label>
					<input
						id="signup-nickname"
						type="text"
						className="form-control mt-1"
						autoComplete="name"
						value={nickname}
						onChange={(e) => setNickname(e.target.value)}
						required
					/>
				</div>

				<div>
					<label htmlFor="signup-username" className="form-label mb-1 fw-semibold">
						اسم المستخدم
					</label>
					<input
						id="signup-username"
						type="text"
						className="form-control mt-1"
						autoComplete="username"
						value={username}
						onChange={(e) => setUsername(e.target.value)}
						required
					/>
				</div>

				<div>
					<label htmlFor="signup-email" className="form-label mb-1 fw-semibold">
						البريد الإلكتروني
					</label>
					<input
						id="signup-email"
						type="email"
						className="form-control mt-1"
						autoComplete="email"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						required
					/>
				</div>

				<div>
					<label htmlFor="signup-password" className="form-label mb-1 fw-semibold">
						كلمة المرور
					</label>
					<input
						id="signup-password"
						type="password"
						className="form-control mt-1"
						autoComplete="new-password"
						aria-describedby="signup-password-help"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						required
						minLength={8}
					/>
					<div id="signup-password-help" className="form-text text-muted">
						يجب أن تتكون من 8 أحرف على الأقل.
					</div>
				</div>

				<button type="submit" className="btn btn-primary rounded-pill w-100" disabled={busy}>
					{busy ? "جارٍ المعالجة…" : "إنشاء الحساب"}
				</button>

				<div className="text-center mt-2">
					لديك حساب؟ <Link to="/login" className="fw-semibold text-decoration-underline">سجّل الدخول</Link>
				</div>
			</form>
		</main>
	);
}
