import React, { useState } from "react";
import { Link } from "react-router-dom";
import { LogIn } from "lucide-react";

export default function Login({ onLogin }: { onLogin: (token: string, user: any) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginType, setLoginType] = useState<"client" | "admin">("client");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      // Check if the user's role matches the selected login type
      if (loginType === "admin" && data.user.role !== "admin") {
        throw new Error("This account does not have admin privileges.");
      }
      if (loginType === "client" && data.user.role === "admin") {
        throw new Error("Please use the Admin login portal.");
      }

      onLogin(data.token, data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[radial-gradient(circle,rgba(124,58,237,0.4)_0%,rgba(124,58,237,0)_70%)] blur-[60px] z-0 pointer-events-none"></div>
      
      <div className="w-full max-w-md bg-[var(--card-bg)]/60 backdrop-blur-xl border border-[var(--border)] rounded-3xl p-8 relative z-10 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-purple-600/20 border border-purple-500/50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-purple-400" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome</h1>
          <p className="text-gray-400 mt-2 text-sm">
            {loginType === "admin" ? "Access the Broker Dashboard" : "Sign in to your Importer/Exporter portal"}
          </p>
        </div>

        {/* Role Selection Toggle */}
        <div className="flex p-1 bg-[var(--bg)] rounded-xl mb-8 border border-[var(--border)]">
          <button
            onClick={() => setLoginType("client")}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${
              loginType === "client" ? "bg-purple-600 text-white shadow-lg" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Importer / Exporter
          </button>
          <button
            onClick={() => setLoginType("admin")}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${
              loginType === "admin" ? "bg-purple-600 text-white shadow-lg" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Broker / Admin
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-xl mb-6 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-[var(--text)] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
              placeholder={loginType === "admin" ? "admin@neximprove.com" : "contact@acme.com"}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-[var(--text)] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(124,58,237,0.3)] disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {loginType === "admin" && (
          <div className="mt-6 p-4 bg-purple-500/5 border border-purple-500/20 rounded-2xl text-center">
            <p className="text-[10px] uppercase tracking-widest text-purple-400 font-bold mb-1">Demo Admin Access</p>
            <p className="text-xs text-gray-400">Email: <span className="text-white font-mono">admin@neximprove.com</span></p>
            <p className="text-xs text-gray-400">Pass: <span className="text-white font-mono">admin123</span></p>
          </div>
        )}

        <div className="mt-6 text-center text-sm text-gray-400">
          Don't have an account?{" "}
          <Link to="/register" className="text-purple-400 hover:text-purple-300 transition-colors">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}
