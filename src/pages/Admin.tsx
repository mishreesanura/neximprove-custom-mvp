import React, { useEffect, useState } from "react";
import { Users, Activity, ShieldCheck, Search, Plus, X, Edit, Trash2, Eye } from "lucide-react";

export default function Admin() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gstin, setGstin] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState("importer");
  const [onboardLoading, setOnboardLoading] = useState(false);
  const [onboardError, setOnboardError] = useState("");

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/dashboard/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch users");
      }

      const data = await res.json();
      setUsers(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(u => 
    u.role !== 'admin' && 
    (u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
     u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
     (u.gstin && u.gstin.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  const validateForm = () => {
    if (name.length < 3) return "Name must be at least 3 characters";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email format";
    if (gstin && gstin.length !== 15) return "GSTIN must be exactly 15 characters";
    if (modalMode === "create" && password.length < 6) return "Password must be at least 6 characters";
    return null;
  };

  const handleOnboardUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setOnboardError(validationError);
      return;
    }

    setOnboardError("");
    setOnboardLoading(true);

    try {
      const token = localStorage.getItem("token");
      const url = modalMode === "create" ? "/api/auth/register" : `/api/dashboard/admin/users/${selectedUser.id}`;
      const method = modalMode === "create" ? "POST" : "PUT";
      
      const res = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name, email, gstin, password, userType }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Operation failed");
      }

      closeModal();
      fetchUsers();
    } catch (err: any) {
      setOnboardError(err.message);
    } finally {
      setOnboardLoading(false);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/dashboard/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error("Failed to delete user");
      }

      fetchUsers();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const openModal = (mode: "create" | "edit" | "view", user?: any) => {
    setModalMode(mode);
    setSelectedUser(user || null);
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setGstin(user.gstin || "");
      setUserType(user.userType || "importer");
    } else {
      setName("");
      setEmail("");
      setGstin("");
      setPassword("");
      setUserType("importer");
    }
    setOnboardError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  // Dummy data for "View Details"
  const getDummyDetails = (user: any) => ({
    totalShipments: Math.floor(Math.random() * 500) + 50,
    activeShipments: Math.floor(Math.random() * 20) + 5,
    lastLogin: new Date(Date.now() - Math.random() * 1000000000).toLocaleDateString(),
    complianceScore: (Math.random() * 20 + 80).toFixed(1) + "%",
    preferredPort: ["Nhava Sheva", "Mundra", "Chennai", "Kolkata"][Math.floor(Math.random() * 4)],
    creditLimit: "$" + (Math.floor(Math.random() * 50) + 10) + "k"
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-2xl text-center">
        {error}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-6 pb-20 md:pb-0 relative">
      {/* Header */}
      <div className="col-span-12 mb-4 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Broker Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Manage your onboarded importers and exporters.</p>
        </div>
        <div className="hidden md:flex gap-3">
          <button 
            onClick={() => openModal("create")}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-[0_0_15px_rgba(124,58,237,0.3)] text-white"
          >
            <Plus className="w-4 h-4  text-white" />
            Onboard New User
          </button>
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Users */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-3xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Users className="w-4 h-4" />
              Total Clients
            </div>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-4xl font-bold">{users.filter(u => u.role !== 'admin').length}</span>
            <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-1 rounded font-medium mb-1">Active</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">Registered importers/exporters</p>
        </div>

        {/* Active Sessions */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-3xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Activity className="w-4 h-4" />
              Active Shipments
            </div>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-4xl font-bold">1,248</span>
            <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-1 rounded font-medium mb-1">On track</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">Across all clients</p>
        </div>

        {/* System Health */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-3xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <ShieldCheck className="w-4 h-4" />
              Compliance Status
            </div>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-4xl font-bold text-green-400">98%</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">Declarations cleared without issues</p>
        </div>
      </div>

      {/* Managed Users List */}
      <div className="col-span-12">
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-3xl p-6 shadow-lg">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h3 className="font-semibold text-lg">Onboarded Clients</h3>
              <p className="text-xs text-gray-400 mt-1">View details of importers and exporters.</p>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input 
                  type="text"
                  placeholder="Search clients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                />
              </div>
              <button 
                onClick={() => openModal("create")}
                className="md:hidden w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-white transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-gray-500 uppercase text-xs border-b border-[var(--border)]">
                <tr>
                  <th className="pb-4 font-medium px-4">Client Name</th>
                  <th className="pb-4 font-medium px-4">Type</th>
                  <th className="pb-4 font-medium px-4">GSTIN</th>
                  <th className="pb-4 font-medium px-4 text-center">Status</th>
                  <th className="pb-4 font-medium px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-purple-500/5 transition-colors group">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center font-bold shadow-lg text-white">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-[var(--text)]">{user.name}</p>
                          <p className="text-[11px] text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`text-[10px] px-2 py-1 rounded-md font-medium uppercase tracking-wider ${
                        user.userType === 'broker' ? 'bg-purple-500/20 text-purple-400' : 
                        user.userType === 'exporter' ? 'bg-orange-500/20 text-orange-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {user.userType || user.role}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-gray-400">
                      {user.gstin || "N/A"}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-1 rounded-md font-medium">
                        Active
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => openModal("view", user)}
                          title="View Details"
                          className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white rounded-lg transition-all"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => openModal("edit", user)}
                          title="Edit User"
                          className="p-2 bg-purple-500/10 text-purple-400 hover:bg-purple-500 hover:text-white rounded-lg transition-all"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          title="Delete User"
                          className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-gray-500">
                      No clients found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal (Create/Edit/View) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <button 
              onClick={closeModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-2xl font-bold mb-1">
              {modalMode === "create" ? "Onboard New Client" : modalMode === "edit" ? "Edit Client" : "Client Details"}
            </h2>
            <p className="text-sm text-gray-400 mb-6">
              {modalMode === "create" ? "Create a new importer or exporter account." : modalMode === "edit" ? "Update user information." : "Overview of client activity and profile."}
            </p>

            {onboardError && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-xl mb-4 text-sm text-center">
                {onboardError}
              </div>
            )}

            {modalMode === "view" ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Total Shipments</p>
                    <p className="text-xl font-bold">{getDummyDetails(selectedUser).totalShipments}</p>
                  </div>
                  <div className="p-3 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Active Now</p>
                    <p className="text-xl font-bold text-purple-400">{getDummyDetails(selectedUser).activeShipments}</p>
                  </div>
                  <div className="p-3 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Compliance Score</p>
                    <p className="text-xl font-bold text-green-400">{getDummyDetails(selectedUser).complianceScore}</p>
                  </div>
                  <div className="p-3 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Credit Limit</p>
                    <p className="text-xl font-bold">{getDummyDetails(selectedUser).creditLimit}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm py-2 border-b border-[var(--border)]">
                    <span className="text-gray-500">Company Name</span>
                    <span className="font-medium">{selectedUser.name}</span>
                  </div>
                  <div className="flex justify-between text-sm py-2 border-b border-[var(--border)]">
                    <span className="text-gray-500">Email Address</span>
                    <span className="font-medium">{selectedUser.email}</span>
                  </div>
                  <div className="flex justify-between text-sm py-2 border-b border-[var(--border)]">
                    <span className="text-gray-500">GSTIN</span>
                    <span className="font-medium font-mono">{selectedUser.gstin || "N/A"}</span>
                  </div>
                  <div className="flex justify-between text-sm py-2 border-b border-[var(--border)]">
                    <span className="text-gray-500">Preferred Port</span>
                    <span className="font-medium">{getDummyDetails(selectedUser).preferredPort}</span>
                  </div>
                  <div className="flex justify-between text-sm py-2">
                    <span className="text-gray-500">Last Login</span>
                    <span className="font-medium">{getDummyDetails(selectedUser).lastLogin}</span>
                  </div>
                </div>
                <button
                  onClick={() => setModalMode("edit")}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white font-medium py-3 rounded-xl transition-all mt-4 shadow-lg"
                >
                  Edit Profile
                </button>
              </div>
            ) : (
              <form onSubmit={handleOnboardUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Company / Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text)] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                    placeholder="Acme Corp"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text)] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                    placeholder="contact@acme.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text)] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                    placeholder="22AAAAA0000A1Z5"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Client Type</label>
                  <select
                    value={userType}
                    onChange={(e) => setUserType(e.target.value)}
                    className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                  >
                    <option value="importer">Importer</option>
                    <option value="exporter">Exporter</option>
                  </select>
                </div>
                {modalMode === "create" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Temporary Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-[var(--text)] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={onboardLoading}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white font-medium py-3 rounded-xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                  {onboardLoading ? "Processing..." : modalMode === "create" ? "Create Account" : "Save Changes"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
