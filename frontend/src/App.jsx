import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/authContext";
import { Loader2 } from "lucide-react";

import Home from "./pages/landingPage";
import Login from "./pages/loginPage";
import Register from "./pages/register";
import Profile from "./pages/profile";
import InvestigationHub from "./pages/investigationHub";
import Interrogation from "./pages/interrogation";
import EvidenceRoom from "./pages/evidenceRoom";
import PartnerPage from "./pages/partnerPage";
import SolutionPage from "./pages/solutionPage";

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-detective flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/game"
          element={
            <ProtectedRoute>
              <InvestigationHub />
            </ProtectedRoute>
          }
        />
        <Route
          path="/interrogation/:transcriptId"
          element={
            <ProtectedRoute>
              <Interrogation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/interrogation"
          element={
            <ProtectedRoute>
              <Interrogation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/evidence"
          element={
            <ProtectedRoute>
              <EvidenceRoom />
            </ProtectedRoute>
          }
        />
        <Route
          path="/solution"
          element={
            <ProtectedRoute>
              <SolutionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/partner"
          element={
            <ProtectedRoute>
              <PartnerPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;