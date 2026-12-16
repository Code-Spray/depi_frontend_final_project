import React, { createContext, useContext, useEffect, useState } from "react";
import { authService } from "../services/auth";

const Ctx = createContext(null);

function getSavedUser() {
	try {
		return JSON.parse(localStorage.getItem("safar_user"));
	} catch {
		return null;
	}
}

export function AuthProvider({ children }) {
	const [user, setUser] = useState(getSavedUser());
	const [token, setToken] = useState(localStorage.getItem("safar_token"));
	const logout = () => {
		localStorage.removeItem("safar_token");
		localStorage.removeItem("safar_user");
		setToken(null);
		setUser(null);
	};
	useEffect(() => {
		const expired = () => logout();
		window.addEventListener("safar:session-expired", expired);
		return () => window.removeEventListener("safar:session-expired", expired);
	}, []);
	const login = async (data, signup = false) => {
		const result = await (signup
			? authService.signup(data)
			: authService.login(data));
		const t = result.token || result.data?.token;
		let u = result.user || result.data?.user || result.data;
		if (t) {
			localStorage.setItem("safar_token", t);
			setToken(t);
		}
		if (u?.userId && !u?.username && !u?.email) {
			try {
				const profile = await authService.user(u.userId);
				if (profile && (profile.id || profile.username)) {
					u = { ...u, ...profile };
				}
			} catch {
				// keep minimal user object if profile fetch fails
			}
		}
		if (u) {
			localStorage.setItem("safar_user", JSON.stringify(u));
			setUser(u);
		}
		return result;
	};
	return (
		<Ctx.Provider
			value={{
				user,
				token,
				isAuthenticated: !!token,
				isAdmin: (user?.role || user?.userType) === "admin",
				login,
				logout,
			}}
		>
			{children}
		</Ctx.Provider>
	);
}
export const useAuth = () => useContext(Ctx);
