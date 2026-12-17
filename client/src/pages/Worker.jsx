import React, { useState } from "react";
import WorkerAuth from "../components/auth/WorkAuth";
import WorkerTestForm from "../components/worker/WorkerTestForm";


const STORAGE_KEY = "jalsuraksha_worker";


function loadSavedSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.token && parsed.worker) return parsed;
  } catch {
    return null;
  }
  return null;
}


export default function Worker() {
  const [session, setSession] = useState(loadSavedSession);
  const [authError, setAuthError] = useState("");


  function handleLoginSuccess(nextSession) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    setAuthError("");
  }


  function handleLogout() {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setAuthError("");
  }


  function handleSessionExpired(message) {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setAuthError(message || "Session expired. Please log in again.");
  }


  if (!session) {
    return <WorkerAuth initialError={authError} onLoginSuccess={handleLoginSuccess} />;
  }


  return (
    <WorkerTestForm
      session={session}
      onLogout={handleLogout}
      onSessionExpired={handleSessionExpired}
    />
  );
}
