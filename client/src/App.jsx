import React from 'react'
import { BrowserRouter, Link, Routes, Route } from "react-router-dom";
import WorkerAuth from './components/auth/WorkAuth';
export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <header className="flex items-center justify-between bg-[#0f4c5c] px-4 py-3 text-white">
          <span className="text-lg font-bold">Water Safety</span>
          <nav className="flex items-center gap-3">
            <Link to="/" className="text-sm font-medium text-white hover:underline">
              Public Map
            </Link>
            <Link to="/ar" className="text-sm font-medium text-white hover:underline">
              Ar Camera
            </Link>
            <Link to="/worker" className="text-sm font-medium text-white hover:underline">
              Worker
            </Link>
          </nav>
        </header>

        <main>
          <Routes>
            <Route path="/worker" element={<WorkerAuth />} />
          </Routes>
        </main>


      </div>
    </BrowserRouter>
  )
}