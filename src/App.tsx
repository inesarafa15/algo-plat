import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuthStore } from "@/store/useAuthStore";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index.tsx";
import Simulateur from "./pages/Simulateur.tsx";
import NotFound from "./pages/NotFound.tsx";
import Auth from "./pages/Auth.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import SessionDetail from "./pages/SessionDetail.tsx";
import Correction from "./pages/Correction.tsx";
import Rejoindre from "./pages/Rejoindre.tsx";
import StudentSession from "./pages/StudentSession.tsx";
import FaireTache from "./pages/FaireTache.tsx";

const queryClient = new QueryClient();

function AppRoutes() {
  const initialize = useAuthStore(s => s.initialize);

  useEffect(() => {
    initialize();
  }, []);

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Index />} />
      <Route path="/simulateur" element={<Simulateur />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/rejoindre" element={<Rejoindre />} />

      {/* Student */}
      <Route path="/seance/:code" element={<StudentSession />} />
      <Route path="/seance/:code/tache/:taskId" element={<FaireTache />} />

      {/* Teacher (protected) */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/session/:id" element={<ProtectedRoute><SessionDetail /></ProtectedRoute>} />
      <Route path="/correction/:submissionId" element={<ProtectedRoute><Correction /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
