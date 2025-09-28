import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './index.css'
import AuthSystem from './components/AuthSystem'
import PaperGenerator from "./components/PaperGenerator";
import Dashboard from './components/Dashboard'
import PaperDetector from './components/PaperDetector'
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <Routes>
        <Route path="/" element={<AuthSystem />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/generate" element={<PaperGenerator />} />  {/* ✅ New Route */}
        <Route path="/analyze" element={<PaperDetector />} />  {/* ✅ New Route */}
      </Routes>
    </Router>
  </React.StrictMode>,
)
