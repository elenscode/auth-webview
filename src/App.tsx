import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { useAuthStore } from "./stores/authStore";
import Auth from "./pages/Auth";
import Home from "./pages/Home";

export default function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/home" element={<Home />} />
        <Route
          path="/"
          element={
            <Navigate to={isAuthenticated ? "/home" : "/auth"} replace />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
