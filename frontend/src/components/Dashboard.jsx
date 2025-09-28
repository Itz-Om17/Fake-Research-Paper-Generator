import React from "react";
import { Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 flex flex-col items-center justify-center text-slate-100 p-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
          <Shield className="h-10 w-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold">Welcome to Dashboard 🎉</h1>
        <p className="text-slate-400 mt-2">
          You are successfully logged in to Research Paper AI Detector
        </p>
      </div>

      {/* Example Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        {/* ✅ Generate Research Paper */}
        <div
          onClick={() => navigate("/generate")}
          className="cursor-pointer p-6 bg-slate-800/60 rounded-2xl border border-slate-600/40 hover:scale-105 transition-transform"
        >
          <h2 className="text-xl font-semibold mb-2">📝 Generate Paper</h2>
          <p className="text-slate-400 text-sm">
            Create a research paper draft with AI assistance.
          </p>
        </div>

        {/* Analyse Research Paper */}
        <div
          onClick={() => navigate("/analyze")}
          className="cursor-pointer p-6 bg-slate-800/60 rounded-2xl border border-slate-600/40 hover:scale-105 transition-transform"
        >
          <h2 className="text-xl font-semibold mb-2">🔍 Analyse Research Paper</h2>
          <p className="text-slate-400 text-sm">
            View past analysis reports and integrity scores.
          </p>
        </div>
      </div>

      {/* Logout Button */}
      <button
        onClick={() => window.location.href = "/"}
        className="mt-10 px-6 py-3 bg-red-600 hover:bg-red-500 rounded-xl shadow-lg font-medium"
      >
        🚪 Logout
      </button>
    </div>
  );
};

export default Dashboard;
