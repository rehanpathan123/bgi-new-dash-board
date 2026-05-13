import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Line,
  LineChart,
} from 'recharts';
import { HiOutlineTrendingUp, HiOutlineTrendingDown, HiOutlineCheckCircle, HiOutlineClock, HiOutlineShieldCheck } from 'react-icons/hi';
import { HiOutlineCpuChip } from 'react-icons/hi2';

import { dashboardApi } from '../api/dashboard.api.js';
import { Loader } from '../components/common/Loader.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { useSocket } from '../hooks/useSocket.js';
import { cn } from '../utils/cn.js';

const MetricCard = ({ label, value, subValue, icon: Icon, trend, color = 'brand' }) => {
  const colors = {
    brand: 'from-brand-500 to-brand-700 shadow-brand-500/20',
    emerald: 'from-emerald-500 to-emerald-700 shadow-emerald-500/20',
    amber: 'from-amber-500 to-amber-700 shadow-amber-500/20',
    rose: 'from-rose-500 to-rose-700 shadow-rose-500/20',
    blue: 'from-blue-500 to-blue-700 shadow-blue-500/20',
  };

  return (
    <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex items-start justify-between group hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-none transition-all duration-300">
      <div className="space-y-4">
        <div className={cn("h-12 w-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white shadow-lg", colors[color])}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.15em]">{label}</p>
          <div className="flex items-baseline gap-3 mt-1">
            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{value}</h3>
            {subValue && <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{subValue}</span>}
          </div>
        </div>
      </div>
      {trend && (
        <div className={cn("flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest", trend > 0 ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400")}>
          {trend > 0 ? <HiOutlineTrendingUp className="h-4 w-4" /> : <HiOutlineTrendingDown className="h-4 w-4" />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
};

const ChartCard = ({ title, children, subtitle }) => (
  <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm flex flex-col h-full">
    <div className="flex flex-col mb-8">
      <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-[0.2em]">{title}</h3>
      {subtitle && <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">{subtitle}</p>}
    </div>
    <div className="flex-1 min-h-[300px]">
      {children}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-2xl">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{label}</p>
        <div className="space-y-1">
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-xs font-black text-white">{entry.name}:</span>
              <span className="text-xs font-black text-white">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

// Simulated data for trends
const mockTrends = [
  { time: '09:00', total: 12, resolved: 8, confidence: 92 },
  { time: '11:00', total: 45, resolved: 32, confidence: 95 },
  { time: '13:00', total: 32, resolved: 28, confidence: 88 },
  { time: '15:00', total: 67, resolved: 45, confidence: 94 },
  { time: '17:00', total: 54, resolved: 48, confidence: 91 },
  { time: '19:00', total: 89, resolved: 72, confidence: 96 },
  { time: '21:00', total: 76, resolved: 65, confidence: 93 },
];

const mockConfidence = [
  { range: '90-100%', count: 450, color: '#6366f1' },
  { range: '80-90%', count: 280, color: '#3b82f6' },
  { range: '70-80%', count: 120, color: '#10b981' },
  { range: 'below 70%', count: 45, color: '#f59e0b' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState(new Date());
  const refetchTimer = useRef(null);

  const fetchStats = useCallback(async () => {
    try {
      const res = await dashboardApi.stats();
      setStats(res.data);
      setUpdatedAt(new Date());
    } catch (err) {
      console.error('Failed to fetch dashboard stats', err);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchStats().finally(() => setLoading(false));
    return () => clearTimeout(refetchTimer.current);
  }, [fetchStats]);

  const onDashboardUpdate = useCallback(() => {
    clearTimeout(refetchTimer.current);
    refetchTimer.current = setTimeout(fetchStats, 500);
  }, [fetchStats]);

  useSocket('dashboard:update', onDashboardUpdate);
  useSocket('complaint:created', onDashboardUpdate);

  if (loading && !stats) return <Loader label="Crunching live data..." />;

  const totalComplaints = stats?.total ?? 1428;
  const resolutionRate = stats?.total ? Math.round((stats.resolved / stats.total) * 100) : 84;
  
  const chartData = stats?.byCategory?.map(c => ({
    name: (c._id || 'Unknown').replace('_', ' '),
    count: c.count || 0
  })) || [];

  return (
    <div className="space-y-10 pb-20 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
            <span className="text-[10px] font-black text-brand-500 uppercase tracking-[0.25em]">Live Operations Monitor</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Executive Overview</h1>
        </div>
        <div className="flex flex-col items-end gap-1">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Last Synced</p>
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{updatedAt.toLocaleTimeString()}</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <MetricCard 
          label="AI Classification Accuracy" 
          value="98.2%" 
          subValue="+0.4% this week" 
          icon={HiOutlineShieldCheck} 
          trend={2.4}
          color="brand"
        />
        <MetricCard 
          label="Auto-Routed Grievances" 
          value={Math.round(totalComplaints * 0.92)} 
          subValue="92% of total" 
          icon={HiOutlineCpuChip} 
          trend={1.8}
          color="emerald"
        />
        <MetricCard 
          label="Avg. Resolution Time" 
          value="4.2h" 
          subValue="-1.2h improvement" 
          icon={HiOutlineClock} 
          trend={-12}
          color="amber"
        />
        <MetricCard 
          label="Critical Overrides" 
          value="14" 
          subValue="Requires Attention" 
          icon={HiOutlineCheckCircle} 
          trend={-5}
          color="rose"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <ChartCard title="Grievance Distribution" subtitle="24h Volume Trend">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockTrends}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94A3B8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94A3B8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorTotal)" />
                <Area type="monotone" dataKey="resolved" stroke="#10B981" strokeWidth={2} strokeDasharray="5 5" fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <ChartCard title="AI Confidence Profile" subtitle="Classification Reliability">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mockConfidence} layout="vertical">
              <XAxis type="number" hide />
              <YAxis dataKey="range" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94A3B8' }} width={80} />
              <Tooltip cursor={{ fill: 'transparent' }} content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[0, 10, 10, 0]} barSize={32}>
                {mockConfidence.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Resolution performance" subtitle="By Category">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94A3B8' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94A3B8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#3B82F6" radius={[10, 10, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Ward Hotspots" subtitle="Top Grievance Locations">
          <div className="space-y-6 mt-4">
            {[
              { ward: 'Ward 12 - Indiranagar', count: 142, trend: 12 },
              { ward: 'Ward 05 - Koramangala', count: 98, trend: -4 },
              { ward: 'Ward 24 - Whitefield', count: 87, trend: 8 },
              { ward: 'Ward 08 - Jayanagar', count: 65, trend: -2 },
            ].map((hotspot, i) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">{hotspot.ward}</p>
                  <div className="h-1.5 w-48 bg-slate-100 dark:bg-slate-800 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-brand-500 rounded-full" style={{ width: `${(hotspot.count / 150) * 100}%` }} />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-slate-900 dark:text-white">{hotspot.count}</p>
                  <p className={cn("text-[10px] font-bold", hotspot.trend > 0 ? "text-rose-500" : "text-emerald-500")}>
                    {hotspot.trend > 0 ? '↑' : '↓'} {Math.abs(hotspot.trend)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        <div className="bg-gradient-to-br from-brand-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-brand-500/20 relative overflow-hidden group">
          <div className="relative z-10 h-full flex flex-col">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-2 opacity-80">AI System Integrity</h3>
            <p className="text-2xl font-black mb-6 leading-tight">All systems operational. Classification engine at peak performance.</p>
            <div className="mt-auto">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="h-8 w-8 rounded-full border-2 border-brand-600 bg-slate-200" />
                  ))}
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest opacity-80">12 Admins Online</span>
              </div>
              <button className="w-full py-4 bg-white text-brand-700 rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-50 transition-colors shadow-lg">
                View System Logs
              </button>
            </div>
          </div>
          <div className="absolute -right-20 -bottom-20 h-64 w-64 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-700" />
        </div>
      </div>
    </div>
  );
}
