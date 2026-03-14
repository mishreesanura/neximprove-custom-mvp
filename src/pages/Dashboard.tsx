import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { FileText, Package, AlertTriangle, ArrowRight, Activity, Bell } from "lucide-react";

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        
        const [profileRes, dataRes] = await Promise.all([
          fetch("/api/dashboard/profile", { headers: { Authorization: `Bearer ${token}` } }),
          fetch("/api/dashboard/data", { headers: { Authorization: `Bearer ${token}` } })
        ]);

        const profileData = await profileRes.json();
        const dashboardData = await dataRes.json();

        setProfile(profileData);
        setData(dashboardData);
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 items-start gap-6 pb-20 md:pb-0">
      {/* Header */}
      <div className="col-span-12 mb-4">
        <h1 className="text-3xl font-bold tracking-tight">Good morning, {profile?.name}</h1>
        <p className="text-gray-400 text-sm mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Top Stats Cards */}
      <div className="col-span-12 lg:col-span-8 lg:self-start grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Pending Declarations */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <FileText className="w-4 h-4" />
              Pending Declarations
            </div>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">{data?.pendingDeclarations}</span>
            <span className="bg-red-500/20 text-red-400 text-[10px] px-2 py-1 rounded font-medium mb-1">+2 today</span>
          </div>
          <p className="text-xs text-gray-500">Awaiting your action</p>
        </div>

        {/* Active Shipments */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Package className="w-4 h-4" />
              Active Shipments
            </div>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">{data?.activeShipments}</span>
            <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-1 rounded font-medium mb-1">On track</span>
          </div>
          <p className="text-xs text-gray-500">Shipments currently in transit</p>
        </div>

        {/* Open Alerts */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <AlertTriangle className="w-4 h-4" />
              Open Alerts
            </div>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">{data?.openAlerts}</span>
          </div>
          <p className="text-xs text-gray-500">Unread system alerts</p>
        </div>

        {/* Completed Clearances (Dummy) */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <FileText className="w-4 h-4" />
              Completed Clearances
            </div>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">18</span>
            <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-2 py-1 rounded font-medium mb-1">+6 this week</span>
          </div>
          <p className="text-xs text-gray-500">Processed successfully</p>
        </div>

        {/* Documents Due (Dummy) */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Package className="w-4 h-4" />
              Documents Due
            </div>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">7</span>
            <span className="bg-amber-500/20 text-amber-400 text-[10px] px-2 py-1 rounded font-medium mb-1">2 urgent</span>
          </div>
          <p className="text-xs text-gray-500">Pending document uploads</p>
        </div>

        {/* Avg Processing Time (Dummy) */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <AlertTriangle className="w-4 h-4" />
              Avg Processing Time
            </div>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">2.4d</span>
            <span className="bg-blue-500/20 text-blue-400 text-[10px] px-2 py-1 rounded font-medium mb-1">-0.3d</span>
          </div>
          <p className="text-xs text-gray-500">Average per declaration</p>
        </div>
      </div>

      {/* Profile Card (Desktop: Right Side, Mobile: Stacked) */}
      <div className="col-span-12 lg:col-span-4 h-full">
        <div className="bg-gradient-to-br from-purple-900/40 to-indigo-900/40 border border-purple-500/30 rounded-2xl p-5 shadow-[0_0_30px_rgba(124,58,237,0.15)] h-full">
          <h3 className="font-semibold mb-3 text-purple-200">Your Profile</h3>
          <div className="space-y-5 ">
            <div className="space-y-1">
              <p className="text-xs text-purple-300/70 uppercase tracking-wider">Company Name</p>
              <p className="font-medium text-base">{profile?.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-purple-300/70 uppercase tracking-wider">Email</p>
              <p className="font-medium text-sm">{profile?.email}</p>
            </div>
            {profile?.gstin && (
              <div className="space-y-1">
                <p className="text-xs text-purple-300/70 uppercase tracking-wider">GSTIN</p>
                <p className="font-medium font-mono text-sm">{profile?.gstin}</p>
              </div>
            )}
            <div className="space-y-1">
              <p className="text-xs text-purple-300/70 uppercase tracking-wider">Role</p>
              <span className="inline-block mt-1 bg-purple-500/20 text-purple-300 text-[10px] px-2 py-1 rounded uppercase tracking-wider font-semibold">
                {profile?.userType || profile?.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-3xl p-6 shadow-lg h-[400px] flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-semibold">Clearance Volume</h3>
              <p className="text-sm text-gray-400 mt-1">Track changes in declarations over time.</p>
            </div>
            <select className="bg-[var(--bg)] border border-[var(--border)] text-xs rounded-lg px-3 py-1.5 text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-purple-500">
              <option>This Week</option>
              <option>Last Week</option>
            </select>
          </div>
          
          <div className="flex-grow w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.clearanceVolume} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text)' }}
                />
                <Bar dataKey="volume" radius={[6, 6, 6, 6]}>
                  {
                    data?.clearanceVolume?.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.day === 'Thu' ? '#7c3aed' : 'rgba(124,58,237,0.2)'} />
                    ))
                  }
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <span className="text-3xl font-bold">+20%</span>
            <p className="text-xs text-gray-400 max-w-[150px]">This week's volume is higher than last week's.</p>
          </div>
        </div>
      </div>

      {/* Right Column: Activity & Notifications */}
      <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
        {/* Recent Activity */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-3xl p-6 shadow-lg flex-grow">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold">Recent Activity</h3>
            <button className="text-xs text-purple-400 hover:text-purple-300 transition-colors">See all</button>
          </div>
          <div className="space-y-4">
            {data?.recentActivity.map((activity: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-3 bg-[var(--bg)] rounded-2xl hover:bg-purple-500/10 transition-colors cursor-pointer border border-[var(--border)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center">
                    <Activity className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Shipment #{activity.id}</p>
                    <p className="text-xs text-gray-400">{activity.date}</p>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-1 rounded-md font-medium ${
                  activity.status === 'Delivered' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'
                }`}>
                  {activity.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-[var(--card-bg)]/80 backdrop-blur-md border border-[var(--border)] rounded-3xl p-6 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold">Notifications</h3>
          </div>
          <div className="space-y-4">
            {data?.notifications.map((notif: any) => (
              <div key={notif.id} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <Bell className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <p className="text-sm text-[var(--text)]">{notif.message}</p>
                  <p className="text-xs text-gray-500 mt-1">{notif.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
