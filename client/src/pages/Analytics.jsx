import { useEffect, useState, useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Pie,
  PieChart,
} from 'recharts';
import { HiOutlineArrowDownTray, HiOutlineCalendarDays } from 'react-icons/hi2';

import { dashboardApi } from '../api/dashboard.api.js';
import { ComplaintMap } from '../components/maps/ComplaintMap.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { cn } from '../utils/cn.js';

const Card = ({ title, children, action }) => (
  <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">{title}</h3>
      {action}
    </div>
    <div className="h-[300px]">
      {children}
    </div>
  </div>
);

const trendData = [
  { date: 'May 01', reports: 45, resolved: 32 },
  { date: 'May 05', reports: 52, resolved: 40 },
  { date: 'May 10', reports: 48, resolved: 45 },
  { date: 'May 15', reports: 70, resolved: 55 },
  { date: 'May 20', reports: 65, resolved: 60 },
  { date: 'May 25', reports: 80, resolved: 72 },
  { date: 'May 30', reports: 95, resolved: 85 },
];

const pieData = [
  { name: 'Roads', value: 400, color: '#3b82f6' },
  { name: 'Water', value: 300, color: '#10b981' },
  { name: 'Sanitation', value: 300, color: '#f59e0b' },
  { name: 'Electricity', value: 200, color: '#f43f5e' },
  { name: 'Other', value: 278, color: '#6366f1' },
];

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30d');

  useEffect(() => {
    Promise.all([dashboardApi.stats(), dashboardApi.heatmap()])
      .then(([s, h]) => {
        setStats(s.data);
        setPoints(h.data ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Compiling analytics..." />;

  const chartData = stats?.byCategory?.map((row) => ({
    category: row._id?.replace('_', ' '),
    count: row.count,
  })) ?? [];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Detailed Analytics</h1>
          <p className="text-sm font-medium text-slate-400 dark:text-slate-500 mt-1">Deep dive into performance metrics and geographic hotspots</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl p-1 shadow-sm">
            {['7d', '30d', '90d', '1y'].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn(
                  "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
                  period === p 
                    ? "bg-brand-500 text-white shadow-md shadow-brand-500/20" 
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                )}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
            <HiOutlineArrowDownTray className="h-5 w-5" />
            CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="Grievance Volume vs Resolution" action={<HiOutlineCalendarDays className="h-5 w-5 text-slate-400" />}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '10px', marginBottom: '4px', textTransform: 'uppercase', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="reports" stroke="#3b82f6" fillOpacity={1} fill="url(#colorReports)" strokeWidth={3} />
                <Area type="monotone" dataKey="resolved" stroke="#10b981" fillOpacity={0} strokeWidth={2} strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>
        
        <Card title="Category Distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px' }}
                itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingTop: '20px' }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Complaints by Category (Bar)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
              <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
              <Tooltip 
                cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px' }}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm overflow-hidden flex flex-col h-[386px]">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-6">Geographic Heatmap</h3>
          <div className="flex-1 rounded-xl overflow-hidden grayscale dark:invert-[0.1] contrast-[1.1]">
            <ComplaintMap points={points} />
          </div>
        </div>
      </div>
    </div>
  );
}
