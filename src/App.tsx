/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import Marketplace from "./pages/Marketplace";
import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Staking from "./pages/Staking";
import Referral from "./pages/Referral";
import Network from "./pages/Network";
import Wallet from "./pages/Wallet";
import Profile from "./pages/Profile";
import Reserve from "./pages/Reserve";
import AdminDashboard from "./pages/AdminDashboard";
import Security from "./pages/Security";
import Settings from "./pages/Settings";
import Landing from "./pages/Landing";

import AIChat from "./components/common/AIChat";

import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./lib/firebase";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-surface flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin shadow-neon-cyan"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex min-h-screen bg-dark-surface text-gray-100">
        {isAuthenticated && <Sidebar />}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {isAuthenticated && <Navbar />}
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[#050507]">
            <Routes>
              <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login onLogin={() => setIsAuthenticated(true)} />} />
              <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <Register />} />
              
              <Route path="/" element={isAuthenticated ? <Dashboard /> : <Landing />} />
              <Route path="/marketplace" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Marketplace /></ProtectedRoute>} />
              <Route path="/staking" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Staking /></ProtectedRoute>} />
              <Route path="/referral" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Referral /></ProtectedRoute>} />
              <Route path="/network" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Network /></ProtectedRoute>} />
              <Route path="/wallet" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Wallet /></ProtectedRoute>} />
              <Route path="/reserve" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Reserve /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Profile /></ProtectedRoute>} />
              <Route path="/security" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Security /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Settings /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AdminDashboard /></ProtectedRoute>} />
              
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
          {isAuthenticated && <AIChat />}
        </div>
      </div>
    </Router>
  );
}

function ProtectedRoute({ isAuthenticated, children }: { isAuthenticated: boolean; children: React.ReactNode }) {
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  return <>{children}</>;
}
