import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Verdict from "../components/common/Verdict";
import {
  angleDifference,
  findNearbySources,
  findNearestSafeSource,
  getCompassHeading,
  getDemoPosition
} from "../utils/geo";
import { findBestVisualMatch } from "../utils/visualMatch";
import { COLOR_HEX, VERDICT_LABELS, speakSelectedVerdict } from "../constants/text";
import api, { getApiErrorMessage } from "../utils/api";


export default function ArView() {
  const navigate = useNavigate();
  const videoRef = useRef(null);


  const [arStarted, setArStarted] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraError, setCameraError] = useState("");
  const [compassDenied, setCompassDenied] = useState(false);
  const [sourceList, setSourceList] = useState([]);
  const [position, setPosition] = useState(null);
  const [heading, setHeading] = useState(null);
  const [manualSelectedId, setManualSelectedId] = useState(null);
  const [visualMatch, setVisualMatch] = useState(null);
  const [lastSpokenId, setLastSpokenId] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoHeading, setDemoHeading] = useState(0);


  async function loadSources() {
    try {
      const res = await api.get("/sources");
      if (Array.isArray(res.data)) setSourceList(res.data);
    } catch {
      setStatusMsg("Could not load sources.");
    }
  }


  useEffect(() => {
    loadSources();
    const timer = setInterval(loadSources, 60000);
    return () => clearInterval(timer);
  }, []);


  useEffect(() => {
    if (videoRef.current && cameraStream) videoRef.current.srcObject = cameraStream;
    return () => cameraStream?.getTracks().forEach((t) => t.stop());
  }, [cameraStream]);


  useEffect(() => {
    if (!arStarted || isDemoMode) return;
    let watchId = null;
    let hasFix = false;
    let lastHeading = null;


    const onPos = (pos) => {
      hasFix = true;
      setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy) });
    };
    const onFallback = () => {
      if (hasFix) return;
      setPosition({ lat: 15.8497, lng: 74.4977, accuracy: 999 });
      setStatusMsg("Location is weak, move to open sky");
    };


    const fallbackTimer = setTimeout(onFallback, 5000);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(onPos, onFallback, { enableHighAccuracy: false, maximumAge: 60000, timeout: 4500 });
      watchId = navigator.geolocation.watchPosition(onPos, () => {}, { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 });
    } else {
      onFallback();
    }


    const handleOrientation = (e) => {
      const next = getCompassHeading(e);
      if (next === null || (lastHeading !== null && Math.abs(angleDifference(next, lastHeading)) < 3)) return;
      lastHeading = next;
      setHeading(Math.round(next));
    };


    const eventName = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    window.addEventListener(eventName, handleOrientation);


    return () => {
      clearTimeout(fallbackTimer);
      if (watchId !== null) navigator.geolocation?.clearWatch(watchId);
      window.removeEventListener(eventName, handleOrientation);
    };
  }, [arStarted, isDemoMode]);


  async function handleStartAr() {
    setCameraError("");
    if (typeof DeviceOrientationEvent?.requestPermission === "function") {
      try {
        if ((await DeviceOrientationEvent.requestPermission()) !== "granted") setCompassDenied(true);
      } catch {
        setCompassDenied(true);
      }
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setCameraStream(stream);
    } catch {
      setCameraError("Please allow camera access to start AR.");
    }
    setArStarted(true);
  }


  async function handleReport(issue) {
    if (!selectedSource) return;
    setStatusMsg("");
    try {
      await api.post("/reports", { sourceId: selectedSource._id, issue });
      setStatusMsg("Report sent. Thank you.");
      await loadSources();
    } catch (err) {
      setStatusMsg(getApiErrorMessage(err, "Could not send report."));
    }
  }


  const activePosition = isDemoMode ? getDemoPosition(sourceList) : position;
  const activeHeading = isDemoMode ? demoHeading : heading;
  let nearbySources = findNearbySources(sourceList, activePosition, activeHeading, 150);
  if (nearbySources.length === 0 && activePosition) {
    nearbySources = findNearbySources(sourceList, activePosition, activeHeading, 500);
  }
  const inViewSources = nearbySources.filter((x) => x.inView);


  useEffect(() => {
    if (!arStarted || isDemoMode || nearbySources.length === 0) return setVisualMatch(null);
    const timer = setInterval(() => {
      const matched = findBestVisualMatch(videoRef.current, nearbySources);
      setVisualMatch(matched ? { sourceId: matched.source._id, name: matched.source.name, score: Math.round(matched.score * 100) } : null);
    }, 800);
    return () => clearInterval(timer);
  }, [arStarted, isDemoMode, sourceList, activePosition?.lat, activePosition?.lng]);


  const selectedItem =
    nearbySources.find((x) => x.source._id === manualSelectedId) ||
    (visualMatch && nearbySources.find((x) => x.source._id === visualMatch.sourceId)) ||
    inViewSources[0] ||
    null;
  const selectedSource = selectedItem?.source || null;


  useEffect(() => {
    if (!selectedSource || selectedSource._id === lastSpokenId) return;
    setLastSpokenId(selectedSource._id);
    speakSelectedVerdict(selectedSource);
    if (selectedSource.shownColor === "red") navigator.vibrate?.([200, 100, 200]);
  }, [selectedSource, lastSpokenId]);


  const safeTarget = selectedSource && selectedSource.shownColor !== "green" ? findNearestSafeSource(sourceList, activePosition) : null;
  const arrowAngle = safeTarget && activeHeading !== null ? Math.round(angleDifference(safeTarget.bearing, activeHeading)) : 0;
  const showFallbackList = nearbySources.length > 0 && (compassDenied || activeHeading === null || inViewSources.length === 0);


  if (!arStarted) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white px-5 py-7 text-center">
        <h2 className="mb-2 text-xl font-bold text-slate-900">AR Camera</h2>
        <p className="mb-4 text-sm text-slate-600">Point the camera at a water source</p>
        <button type="button" onClick={handleStartAr} className="min-h-[48px] rounded-lg bg-[#0f4c5c] px-7 py-3 text-base font-semibold text-white hover:bg-[#0b3b48]">
          Start AR
        </button>
      </div>
    );
  }


  return (
    <div className="fixed inset-0 z-[1000] bg-black">
      <video ref={videoRef} className="fixed inset-0 h-full w-full object-cover" autoPlay playsInline muted />
      <div className="pointer-events-none fixed inset-0 flex flex-col p-3">
        <div className="flex items-center justify-between gap-2.5">
          <button type="button" onClick={() => navigate("/")} className="pointer-events-auto min-h-[44px] rounded-lg bg-slate-900/85 px-4 py-2 text-sm font-semibold text-white">Exit AR</button>
          <label className="pointer-events-auto flex min-h-[44px] items-center gap-1.5 rounded-lg bg-slate-900/85 px-3 py-1.5 text-xs font-semibold text-white">
            <input type="checkbox" checked={isDemoMode} onChange={(e) => setIsDemoMode(e.target.checked)} />
            <span>Demo mode</span>
          </label>
        </div>


        {activePosition && (
          <div className="mt-2 self-start rounded-full bg-slate-900/80 px-2.5 py-1.5 text-xs font-semibold text-white">
            GPS: {activePosition.lat.toFixed(5)}, {activePosition.lng.toFixed(5)} (±{activePosition.accuracy} m){activePosition.accuracy > 30 ? " - Location is weak, move to open sky" : ""}
          </div>
        )}
        {visualMatch && <div className="mt-2 self-start rounded-full bg-slate-900/80 px-2.5 py-1.5 text-xs font-semibold text-white">Visual match: {visualMatch.name} ({visualMatch.score}%)</div>}
        {cameraError && <div className="mt-2 rounded-lg bg-[#c23b2e]/90 px-3 py-2.5 text-xs font-semibold text-white">{cameraError}</div>}
        {compassDenied && <div className="mt-2 rounded-lg bg-[#c23b2e]/90 px-3 py-2.5 text-xs font-semibold text-white">Please allow motion sensors for compass direction.</div>}


        {isDemoMode && (
          <div className="mt-2 rounded-lg bg-slate-900/85 px-3 py-2 text-xs text-white">
            <span>Heading: {demoHeading}°</span>
            <input type="range" min="0" max="359" value={demoHeading} onChange={(e) => setDemoHeading(Number(e.target.value))} className="pointer-events-auto mt-1.5 w-full" />
          </div>
        )}


        {inViewSources.map((item) => {
          const color = item.source.shownColor || "grey";
          const hex = COLOR_HEX[color] || COLOR_HEX.grey;
          const isSelected = selectedSource?._id === item.source._id;
          return (
            <button
              key={item.source._id}
              type="button"
              style={{ left: `${item.leftPercent}%`, borderColor: isSelected ? "#ffffff" : hex }}
              onClick={() => setManualSelectedId(item.source._id)}
              className={`pointer-events-auto absolute top-[42%] flex min-h-[48px] -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 whitespace-nowrap rounded-full border-[3px] bg-slate-900/90 px-3.5 py-2 text-sm font-bold text-white ${isSelected ? "shadow-xl ring-4 ring-white/40" : ""}`}
            >
              <span className="inline-block h-6 w-6 shrink-0 rounded-full border-2 border-white shadow" style={{ backgroundColor: hex }} />
              <span>{item.source.name} ({item.distance} m)</span>
            </button>
          );
        })}


        {showFallbackList && (
          <div className="mt-3 flex max-h-[36vh] flex-col gap-1.5 overflow-y-auto">
            <div className="text-xs font-semibold text-white drop-shadow">Nearby sources</div>
            {nearbySources.map((item) => {
              const hex = COLOR_HEX[item.source.shownColor] || COLOR_HEX.grey;
              return (
                <button
                  key={item.source._id}
                  type="button"
                  onClick={() => setManualSelectedId(item.source._id)}
                  style={{ borderLeftWidth: "8px", borderLeftColor: hex }}
                  className="pointer-events-auto flex min-h-[48px] items-center gap-3 rounded-lg bg-slate-900/90 px-3 py-2 text-left text-sm font-semibold text-white"
                >
                  <span className="inline-block h-6 w-6 shrink-0 rounded-full border-2 border-white shadow" style={{ backgroundColor: hex }} />
                  <span>{item.source.name} - {item.distance} m away</span>
                </button>
              );
            })}
          </div>
        )}


        {!activePosition && <div className="m-auto rounded-xl bg-slate-900/90 p-4 text-center text-sm text-white"><p>Getting GPS location...</p></div>}


        {activePosition && nearbySources.length === 0 && (
          <div className="m-auto rounded-xl bg-slate-900/90 p-4 text-center text-sm text-white">
            <p className="mb-3">No water source nearby</p>
            <button type="button" onClick={() => navigate("/")} className="pointer-events-auto min-h-[44px] rounded-lg bg-[#0f4c5c] px-4 py-2 font-semibold text-white">Open map</button>
          </div>
        )}


        {selectedSource && (
          <div className="pointer-events-auto mt-auto">
            <div
              className="mb-2 flex items-center justify-center gap-2.5 rounded-xl border-2 border-white px-4 py-3 text-center text-lg font-extrabold tracking-wide text-white shadow-lg"
              style={{ backgroundColor: COLOR_HEX[selectedSource.shownColor] || COLOR_HEX.grey }}
            >
              <span>{(VERDICT_LABELS[selectedSource.shownColor] || VERDICT_LABELS.grey).label}</span>
            </div>
            {selectedSource.shownColor !== "green" && (
              <div className="mb-1.5 flex items-center gap-2.5 rounded-lg bg-slate-900/90 px-3 py-2 text-xs font-semibold text-white">
                {safeTarget ? (
                  <>
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1d7f4a] text-base font-bold text-white" style={{ transform: `rotate(${arrowAngle}deg)` }}>↑</span>
                    <span>Nearest safe water: {safeTarget.source.name}, {safeTarget.distance} m</span>
                  </>
                ) : (
                  <span>No safe green source within 1000 m</span>
                )}
              </div>
            )}
            <Verdict source={selectedSource} compact={true} onReport={handleReport} statusMsg={statusMsg} />
          </div>
        )}
      </div>
    </div>
  );
}
