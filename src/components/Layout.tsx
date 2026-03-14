import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, LogOut, Search, Bell, Settings, Sun, Moon } from "lucide-react";
import clsx from "clsx";
import { useState, useEffect } from "react";

export default function Layout({ onLogout, userRole }: { onLogout: () => void, userRole: string | null }) {
  const location = useLocation();
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("theme");
    return (saved as "dark" | "light") || "dark";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark");
  };

  const navItems = userRole === "admin" 
    ? [{ name: "Broker Panel", path: "/admin", icon: Users }]
    : [{ name: "Dashboard", path: "/dashboard", icon: LayoutDashboard }];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] font-sans overflow-x-hidden transition-colors duration-300">
      {/* Top Glow */}
      <div className="absolute top-[-150px] left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[radial-gradient(circle,rgba(124,58,237,0.4)_0%,rgba(124,58,237,0)_70%)] blur-[60px] z-0 pointer-events-none"></div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between bg-[var(--card-bg)]/60 backdrop-blur-md border border-[var(--border)] rounded-3xl px-6 py-3 mx-4 mt-8 lg:max-w-7xl lg:mx-auto">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <div className="w-10 h-10 bg-purple-600/20 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-purple-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
            </svg>
          </div>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={clsx(
                    "px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-colors",
                    isActive
                      ? "bg-purple-600 text-white shadow-lg"
                      : "text-gray-400 hover:text-purple-500"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex gap-2">
            <button 
              onClick={toggleTheme}
              className="w-10 h-10 border border-[var(--border)] rounded-xl flex items-center justify-center text-gray-400 hover:text-purple-500 transition-colors"
            >
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button className="w-10 h-10 border border-[var(--border)] rounded-xl flex items-center justify-center text-gray-400 hover:text-purple-500 transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <button className="w-10 h-10 border border-[var(--border)] rounded-xl flex items-center justify-center text-gray-400 hover:text-purple-500 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>
          <div className="h-8 w-[1px] bg-[var(--border)] mx-2 hidden md:block"></div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border border-purple-500/50 bg-purple-900/50 flex items-center justify-center text-purple-200 font-bold">
              {userRole === 'admin' ? 'A' : 'U'}
            </div>
            <button onClick={onLogout} className="text-gray-400 hover:text-red-500 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] bg-[var(--card-bg)]/80 backdrop-blur-md rounded-full px-6 py-4 flex items-center justify-between z-50 border border-[var(--border)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={clsx(
                "flex flex-col items-center",
                isActive ? "text-purple-500" : "text-zinc-500"
              )}
            >
              <div className={clsx("p-2 rounded-xl", isActive && "bg-purple-500/10")}>
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
        <button 
          onClick={toggleTheme}
          className="text-zinc-500 hover:text-purple-500 transition-colors"
        >
          {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        <button onClick={onLogout} className="text-zinc-500 hover:text-red-500 transition-colors">
          <LogOut className="w-6 h-6" />
        </button>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8 pb-24 md:pb-8">
        <Outlet />
      </main>
    </div>
  );
}
