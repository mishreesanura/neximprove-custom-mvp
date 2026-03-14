import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import Layout from "./components/Layout";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    if (token && user) {
      setIsAuthenticated(true);
      setUserRole(JSON.parse(user).role);
    }
  }, []);

  const handleLogin = (token: string, user: any) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setIsAuthenticated(true);
    setUserRole(user.role);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    setUserRole(null);
    navigate("/login", { replace: true });
  };

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login onLogin={handleLogin} /> : <Navigate to={userRole === "admin" ? "/admin" : "/dashboard"} />} />
      <Route path="/register" element={!isAuthenticated ? <Register onLogin={handleLogin} /> : <Navigate to={userRole === "admin" ? "/admin" : "/dashboard"} />} />
      
      <Route path="/" element={isAuthenticated ? <Layout onLogout={handleLogout} userRole={userRole} /> : <Navigate to="/login" />}>
        <Route index element={<Navigate to={userRole === "admin" ? "/admin" : "/dashboard"} />} />
        <Route path="dashboard" element={userRole === "admin" ? <Navigate to="/admin" /> : <Dashboard />} />
        {userRole === "admin" && <Route path="admin" element={<Admin />} />}
      </Route>
    </Routes>
  );
}
