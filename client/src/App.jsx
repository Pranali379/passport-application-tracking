
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ApplicantDashboard from "./pages/ApplicantDashboard";
import ApplicationDetails from "./pages/ApplicationDetails";
import OperatorDashboard from "./pages/OperatorDashboard";
import OperatorApplicationDetails from "./pages/OperatorApplicationDetails";

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}


function HomeRedirect() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  return user.role === "applicant"
    ? <Navigate to="/applicant" replace />
    : <Navigate to="/operator" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/applicant"
        element={
          <ProtectedRoute roles={["applicant"]}>
            <ApplicantDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/operator"
        element={
          <ProtectedRoute roles={["operator", "admin"]}>
            <OperatorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
  path="/applicant/applications/:id"
  element={
    <ProtectedRoute roles={["applicant"]}>
      <ApplicationDetails />
    </ProtectedRoute>
  }
/>

<Route
  path="/operator/applications/:id"
  element={
    <ProtectedRoute roles={["operator", "admin"]}>
      <OperatorApplicationDetails />
    </ProtectedRoute>
  }
/>
    </Routes>

  );
}
