import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../Components/Login";
import ProtectedRoute from "./ProtectedRoute";
import MiniDrawer from "../Components/MiniDrawer";


export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/menu"
        element={
          <ProtectedRoute>
            <MiniDrawer />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
