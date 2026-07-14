import { useEffect } from "react";
import { AppProvider, useAppState } from "@/app/app-state";
import { AppShell } from "@/app/app-shell";
import { useCurrentRoute } from "@/app/router";
import { navigate } from "@/hooks/use-pathname";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AppContent() {
  
  const { session } = useAppState();
  const currentRoute = useCurrentRoute();
  const RouteComponent = currentRoute.element;

  useEffect(() => {
    if (!session.isAuthenticated && !currentRoute.isPublic) {
      navigate("/login", { replace: true });
    }
  }, [currentRoute.isPublic, session.isAuthenticated]);

  useEffect(() => {
    if (session.isAuthenticated && currentRoute.path === "/login") {
      navigate("/", { replace: true });
    }
  }, [currentRoute.path, session.isAuthenticated]);

  if (currentRoute.isPublic) {
    return <RouteComponent params={currentRoute.params} />;
  }

  if (!session.isAuthenticated) {
    return null;
  }

  return <AppShell />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
      <ToastContainer position="top-right" autoClose={3500} newestOnTop />
    </AppProvider>
  );
}