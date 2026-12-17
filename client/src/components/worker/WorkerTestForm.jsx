import React, { useEffect, useState } from "react";
import { distanceInMeters } from "../../utils/geo";
import api, { getApiErrorMessage } from "../../utils/api";


const SANITARY_QUESTIONS = {
  toilet: "Toilet or septic tank within 15 m",
  cracked: "Cracked or dirty platform",
  cloudy: "Cloudy or smelly water",
  stagnant: "Stagnant water or open drain nearby",
  illness: "Recent diarrhoea or vomiting nearby"
};


export default function WorkerTestForm({ session, onLogout, onSessionExpired }) {
  const [sources, setSources] = useState([]);
  const [lat, setLat] = useState("15.8497");
  const [lng, setLng] = useState("74.4977");
  const [selectedSourceId, setSelectedSourceId] = useState("NEW");
  const [name, setName] = useState("");
  const [type, setType] = useState("borewell");
  const [village, setVillage] = useState("");
  const [tds, setTds] = useState("");
  const [ph, setPh] = useState("");
  const [answers, setAnswers] = useState({
    toilet: false,
    cracked: false,
    cloudy: false,
    stagnant: false,
    illness: false
  });
  const [resultMsg, setResultMsg] = useState("");


  async function fetchSources() {
    try {
      const res = await api.get("/sources");
      if (Array.isArray(res.data)) setSources(res.data);
    } catch {
      setResultMsg("Could not load sources.");
    }
  }


  useEffect(() => {
    fetchSources();
  }, []);


  function handleCaptureGps() {
    setResultMsg("");
    if (!navigator.geolocation) return setResultMsg("Geolocation is not supported.");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(String(pos.coords.latitude.toFixed(6)));
        setLng(String(pos.coords.longitude.toFixed(6)));
      },
      () => setResultMsg("Could not read GPS location."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }


  function toggleAnswer(key) {
    setAnswers((prev) => ({ ...prev, [key]: !prev[key] }));
  }


  async function handleSaveTest(e) {
    e.preventDefault();
    setResultMsg("");
    const authHeaders = { Authorization: "Bearer " + session.token };
    try {
      let targetId = selectedSourceId;
      if (targetId === "NEW") {
        const createRes = await api.post(
          "/sources",
          { name, type, village, lat: Number(lat), lng: Number(lng) },
          { headers: authHeaders }
        );
        targetId = createRes.data._id;
        setName("");
        setVillage("");
      }
      const testRes = await api.put(
        "/sources/" + targetId + "/test",
        { tds: Number(tds), ph: Number(ph), answers },
        { headers: authHeaders }
      );
      setResultMsg("Saved colour: " + String(testRes.data.color).toUpperCase());
      await fetchSources();
    } catch (err) {
      if (err?.response?.status === 401) {
        onSessionExpired(getApiErrorMessage(err, "Session expired. Please log in again."));
        return;
      }
      setResultMsg(getApiErrorMessage(err, "Error saving check."));
    }
  }


  const nearbySources = sources.filter((s) => {
    const dist = distanceInMeters(Number(lat), Number(lng), s.lat, s.lng);
    return !Number.isNaN(dist) && dist <= 150;
  });
  const needsVisitList = sources.filter((s) => s.needsVisit);


  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f4c5c] focus:outline-none focus:ring-2 focus:ring-[#0f4c5c]/20";
  const labelClass = "mb-1 mt-3 block text-sm font-bold text-slate-800";
  const primaryBtn =
    "rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b3b48] disabled:opacity-50";


  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3.5">
        <span className="text-sm text-slate-700">
          Logged in as: <strong>{session.worker.name}</strong> ({session.worker.email})
        </span>
        <button type="button" onClick={onLogout} className={primaryBtn}>
          Logout
        </button>
      </div>


      <h2 className="mb-3 text-xl font-bold text-slate-900">Field Worker Panel</h2>
      <form onSubmit={handleSaveTest} className="mb-4 rounded-lg border border-slate-200 bg-white p-4">
        <button type="button" onClick={handleCaptureGps} className={primaryBtn}>
          Capture current GPS
        </button>


        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Latitude</label>
            <input type="number" step="any" value={lat} onChange={(e) => setLat(e.target.value)} className={inputClass} required />
          </div>
          <div>
            <label className={labelClass}>Longitude</label>
            <input type="number" step="any" value={lng} onChange={(e) => setLng(e.target.value)} className={inputClass} required />
          </div>
        </div>


        <label className={labelClass}>Choose nearby source (within 150 m)</label>
        <select value={selectedSourceId} onChange={(e) => setSelectedSourceId(e.target.value)} className={inputClass}>
          <option value="NEW">+ Add new source</option>
          {nearbySources.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name} ({s.type})
            </option>
          ))}
        </select>


        {selectedSourceId === "NEW" && (
          <div>
            <label className={labelClass}>Source name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} required />
            <label className={labelClass}>Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
              <option value="pond">pond</option>
              <option value="well">well</option>
              <option value="borewell">borewell</option>
              <option value="tap">tap</option>
              <option value="handpump">handpump</option>
              <option value="river">river</option>
            </select>
            <label className={labelClass}>Village</label>
            <input type="text" value={village} onChange={(e) => setVillage(e.target.value)} className={inputClass} required />
          </div>
        )}


        <label className={labelClass}>TDS (ppm)</label>
        <input type="number" value={tds} onChange={(e) => setTds(e.target.value)} className={inputClass} required />


        <label className={labelClass}>pH</label>
        <input type="number" step="0.1" value={ph} onChange={(e) => setPh(e.target.value)} className={inputClass} required />


        <div className="my-3 space-y-2">
          {Object.keys(SANITARY_QUESTIONS).map((key) => (
            <label key={key} className="flex items-center gap-2 text-sm font-normal text-slate-800">
              <input type="checkbox" checked={Boolean(answers[key])} onChange={() => toggleAnswer(key)} className="h-4 w-4" />
              <span>{SANITARY_QUESTIONS[key]}</span>
            </label>
          ))}
        </div>


        <button type="submit" className={primaryBtn}>Save check</button>
        {resultMsg && <p className="mt-2.5 text-sm font-bold text-slate-800">{resultMsg}</p>}
      </form>


      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="mb-2 text-base font-bold text-slate-900">Needs visit (3+ reports in 48 hours)</h3>
        {needsVisitList.length === 0 && <p className="text-sm text-slate-500">-</p>}
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          {needsVisitList.map((s) => (
            <li key={s._id}>
              <strong>{s.name}</strong> ({s.village}) - {s.reportsLast48h} reports
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
