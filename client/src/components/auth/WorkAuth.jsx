import React, { useState } from "react";
import api, { getApiErrorMessage } from "../../utils/api";

export default function WorkerAuth({ t, initialError, onLoginSuccess }) {
    const [authMode, setAuthMode] = useState("login")
    const [workerName, setWorkerName] = useState("");
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [authError, setAuthError] = useState(initialError || "");

    async function handleAuthSubmit(e) {
        e.preventDefault();
        setAuthError("")

        const endPoint = authMode === "register" ? "api/worker/register" : "api/worker/login"
        const payload = authMode === "register" ?
            { name: workerName, email: email, password: password } : { email: email, password: password }

        try {
            const res = await api.post(endPoint, payload);
            setPassword("");
            onLoginSuccess({ token: res.data.token, worker: res.data.worker })
        } catch (err) {
            setAuthError(getApiErrorMessage(err, "Authentication failed."))
        }
    }

    return (
        <>
            <form onSubmit={handleAuthSubmit} className="mx-auto my-7 max-w-[420px] rounded-2xl border border-slate-200 bg-white p-7
        shadow-lg shadow-[#0f4c5c]/10" >
                <div className="mb-4">
                    <h2 className="mb-1 text-xl font-bold text-slate-900">
                        WORKER PANEL
                    </h2>
                    <p className="text-sm text-slate-500"> Sign in or create a worker account to log water tests </p>
                </div>

                <div className="mb-4 flex gap-1 rounded-xl bg-slate-100 p-1">
                    <button type="button"
                        onClick={function () {
                            setAuthMode("login");
                            setAuthError("")
                        }}
                        className={authMode === "login" ? "flex-1 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black"
                            : "flex-1 rounded-lg bg-green-500 px-3 py-2 text-sm font-semibold text-black"}
                    > Login
                    </button>
                    <button
                        type="button"
                        onClick={function () {
                            setAuthMode("register");
                            setAuthError("")
                        }}
                        className={authMode === "register" ? "flex-1 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black"
                            : "flex-1 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-600"
                        }
                    >
                        Register
                    </button>
                </div>

                {authMode === "register" && (
                    <div>
                        <label>
                            Username
                        </label>
                        <input
                            type="text"
                            placeholder="Enter your name"
                            value={workerName}
                            onChange={function (e) { setWorkerName(e.target.value); }}
                            required
                        />
                    </div>
                )}

                <label>
                    Email
                </label>
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={function (e) { setEmail(e.target.value) }}
                    required
                />

                <label>
                    Password
                </label>
                <input
                    type="password"
                    placeholder="*******"
                    value={password}
                    onChange={function (e) { setPassword(e.target.value) }}
                    required
                />

                <button type="submit"
                    className="mt-4 w-full rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-sm font-semibold text-white"
                >
                    {authMode === "register" ? "Create account" : "Login"}
                </button>

                {authError && (
                    <div className="mt-3.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700">
                        {authError}
                    </div>
                )}


            </form>
        </>
    )
}