import React from "react";
import { BrowserRouter, Link, Routes, Route } from "react-router-dom";
import Public from "./pages/Public";
import ArView from "./pages/ArView";
import Worker from "./pages/Worker";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <header className="flex items-center justify-between bg-[#0f4c5c] px-4 py-3 text-white">
          <span className="text-lg font-bold">JalSuraksha</span>
          <nav className="flex items-center gap-3">
            <Link to="/" className="text-sm font-medium text-white hover:underline">
              Public Map
            </Link>
            <Link to="/ar" className="text-sm font-medium text-white hover:underline">
              AR Camera
            </Link>
            <Link to="/worker" className="text-sm font-medium text-white hover:underline">
              Worker
            </Link>
          </nav>
        </header>

        <main className="mx-auto max-w-3xl p-4">
          <Routes>
            <Route path="/" element={<Public />} />
            <Route path="/ar" element={<ArView />} />
            <Route path="/worker" element={<Worker />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
