import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import ApplyLeave from "./pages/ApplyLeave";
import LeaveHistory from "./pages/LeaveHistory";
import LeaveDetails from "./pages/LeaveDetails";
import PendingApprovals from "./pages/PendingApprovals";
import EmployeeProfile from "./pages/EmployeeProfile";
import NotFound from "./pages/NotFound";

function RoleHome() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "manager" ? "/manager/dashboard" : "/dashboard"} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RoleHome />} />

          {/* Employee routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["employee"]}>
                <EmployeeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/apply-leave"
            element={
              <ProtectedRoute allowedRoles={["employee"]}>
                <ApplyLeave />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leave-history"
            element={
              <ProtectedRoute allowedRoles={["employee"]}>
                <LeaveHistory />
              </ProtectedRoute>
            }
          />

          {/* Manager routes */}
          <Route
            path="/manager/dashboard"
            element={
              <ProtectedRoute allowedRoles={["manager"]}>
                <ManagerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/pending-approvals"
            element={
              <ProtectedRoute allowedRoles={["manager"]}>
                <PendingApprovals />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/leave-history"
            element={
              <ProtectedRoute allowedRoles={["manager"]}>
                <LeaveHistory />
              </ProtectedRoute>
            }
          />

          {/* Shared routes */}
          <Route
            path="/leave/:id"
            element={
              <ProtectedRoute allowedRoles={["employee", "manager"]}>
                <LeaveDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={["employee", "manager"]}>
                <EmployeeProfile />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
