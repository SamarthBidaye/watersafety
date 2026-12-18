import React, { useState } from "react";
import api, { getApiErrorMessage } from "../../utils/api";

export default function WorkerAuth({ t, initialError, onLoginSuccess }) {
    const [authMode, setAuthMode] = useState("login");
    const [workerName, setWorkerName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [authError, setAuthError] = useState(initialError || "");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleAuthSubmit(e) {
        e.preventDefault();
        setAuthError("");
        setIsSubmitting(true);

        const endPoint = authMode === "register" ? "/workers/register" : "/workers/login";
        const payload = authMode === "register"
            ? { name: workerName, email: email, password: password }
            : { email: email, password: password };

        try {
            const res = await api.post(endPoint, payload);
            setPassword("");
            onLoginSuccess({ token: res.data.token, worker: res.data.worker });
        } catch (err) {
            setAuthError(getApiErrorMessage(err, "Authentication failed."));
        } finally {
            setIsSubmitting(false);
        }
    }

    const inputClass =
        "mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0f4c5c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]/20";
    const labelClass = "block text-xs font-semibold uppercase tracking-wide text-slate-600";

    return (
        <div className="mx-auto my-8 max-w-[420px]">
            <form
                onSubmit={handleAuthSubmit}
                className="rounded-2xl border border-slate-200 bg-white p-7 shadow-lg shadow-[#0f4c5c]/10"
            >
                <div className="mb-5 text-center">
                    <span className="inline-block rounded-full bg-[#eef6f8] px-3 py-1 text-xs font-semibold tracking-wide text-[#0f4c5c]">
                        Field Worker Access
                    </span>
                    <h2 className="mt-2.5 text-2xl font-bold text-slate-900">
                        {authMode === "register" ? "Create Worker Account" : "Worker Sign In"}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {authMode === "register"
                            ? "Register to log water quality tests and source locations"
                            : "Sign in to your account to log water tests"}
                    </p>
                </div>

                <div className="mb-5 flex gap-1 rounded-xl bg-slate-100 p-1">
                    <button
                        type="button"
                        onClick={function () {
                            setAuthMode("login");
                            setAuthError("");
                        }}
                        className={
                            authMode === "login"
                                ? "flex-1 cursor-pointer rounded-lg bg-white px-3 py-2 text-sm font-semibold text-[#0f4c5c] shadow-sm transition"
                                : "flex-1 cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
                        }
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        onClick={function () {
                            setAuthMode("register");
                            setAuthError("");
                        }}
                        className={
                            authMode === "register"
                                ? "flex-1 cursor-pointer rounded-lg bg-white px-3 py-2 text-sm font-semibold text-[#0f4c5c] shadow-sm transition"
                                : "flex-1 cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
                        }
                    >
                        Register
                    </button>
                </div>

                <div className="space-y-4">
                    {authMode === "register" && (
                        <div>
                            <label htmlFor="worker-name" className={labelClass}>
                                Full Name
                            </label>
                            <input
                                id="worker-name"
                                type="text"
                                placeholder="Enter your name"
                                value={workerName}
                                onChange={function (e) { setWorkerName(e.target.value); }}
                                className={inputClass}
                                required
                            />
                        </div>
                    )}

                    <div>
                        <label htmlFor="worker-email" className={labelClass}>
                            Email
                        </label>
                        <input
                            id="worker-email"
                            type="email"
                            placeholder="worker@example.com"
                            value={email}
                            onChange={function (e) { setEmail(e.target.value); }}
                            className={inputClass}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="worker-password" className={labelClass}>
                            Password
                        </label>
                        <input
                            id="worker-password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={function (e) { setPassword(e.target.value); }}
                            className={inputClass}
                            minLength={authMode === "register" ? 4 : undefined}
                            required
                        />
                        {authMode === "register" && (
                            <p className="mt-1 text-xs text-slate-400">Minimum 4 characters</p>
                        )}
                    </div>
                </div>

                {authError && (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                        {authError}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-5 w-full cursor-pointer rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b3b48] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting
                        ? authMode === "register"
                            ? "Creating account..."
                            : "Signing in..."
                        : authMode === "register"
                            ? "Create Account"
                            : "Sign In"}
                </button>
            </form>
        </div>
    );
}