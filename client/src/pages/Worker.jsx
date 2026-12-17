import React, { useState } from "react";



const STORAGE_KEY = "jalsuraksha_worker"; 

function loadSavedSession() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if(!raw) {
            return null;
        }
        const parsed = JSON.parse(raw);
        if (parsed && parsed.token && parsed.worker) {
            return parsed;
        }
    } catch (err) {

    }
    return null
} 


export default function Worker() {
    const [session, setSession] = useState(loadSavedSession);
    const [authError, setAuthError] = useState("");

    function handleLoginSuccess(nextSession) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
        setSession(nextSession)
        setAuthError("")
    }
}