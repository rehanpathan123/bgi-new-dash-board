import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineMagnifyingGlass, HiOutlineFunnel, HiOutlineChevronRight, HiOutlinePlus } from 'react-icons/hi2';

import { complaintApi } from '../api/complaint.api.js';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { PRIORITY_COLORS, STATUS_COLORS, COMPLAINT_CATEGORIES, COMPLAINT_STATUS, COMPLAINT_PRIORITY } from '../constants/complaint.js';
import { ROUTES } from '../constants/routes.js';
import { timeAgo } from '../utils/formatDate.js';
import { cn } from '../utils/cn.js';

export default function ComplaintList() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    setLoading(true);
    complaintApi
      .list({ page: 1, limit: 100 }) // Fetch more for client-side filtering demo
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = useMemo(() => {
    if (!data?.items) return [];
    return data.items.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || item.priority === priorityFilter;
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      
      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    });
  }, [data, searchQuery, statusFilter, priorityFilter, categoryFilter]);

  if (loading) return <Loader label="Retrieving grievances..." />;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Grievance Queue</h1>
          <p className="text-sm font-medium text-slate-400 dark:text-slate-500 mt-1">Manage and track all submitted citizen complaints</p>
        </div>
        <Link to={ROUTES.COMPLAINT_NEW} className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-brand-500/20 transition-all">
          <HiOutlinePlus className="h-5 w-5" />
          New Grievance
        </Link>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1 group">
          <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-brand-500 transition-colors" />
          <input
            type="text"
            placeholder="Search by title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-10 pr-4 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500/20 transition-all outline-none text-slate-900 dark:text-white shadow-sm"
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-12 px-4 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 outline-none focus:ring-2 focus:ring-brand-500/20 transition-all shadow-sm"
          >
            <option value="all">All Statuses</option>
            {Object.values(COMPLAINT_STATUS).map(s => (
              <option key={s} value={s}>{s.replace('_', ' ').charAt(0).toUpperCase() + s.replace('_', ' ').slice(1)}</option>
            ))}
          </select>

          <select 
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-12 px-4 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 outline-none focus:ring-2 focus:ring-brand-500/20 transition-all shadow-sm"
          >
            <option value="all">All Priorities</option>
            {Object.values(COMPLAINT_PRIORITY).map(p => (
              <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
            ))}
          </select>

          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-12 px-4 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 outline-none focus:ring-2 focus:ring-brand-500/20 transition-all shadow-sm"
          >
            <option value="all">All Categories</option>
            {COMPLAINT_CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* List */}
      {!filteredItems.length ? (
        <EmptyState
          title="No results found"
          description="Try adjusting your filters or search query to find what you're looking for."
        />
      ) : (
        <div className="grid gap-4">
          {filteredItems.map((c) => (
            <Link
              key={c._id}
              to={ROUTES.COMPLAINT_DETAIL(c._id)}
              className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-none hover:border-brand-500/30 group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <Badge className={cn("px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider", STATUS_COLORS[c.status])}>
                    {c.status.replace('_', ' ')}
                  </Badge>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{timeAgo(c.createdAt)}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 group-hover:text-brand-500 transition-colors truncate">{c.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1 max-w-2xl">{c.description}</p>
              </div>

              <div className="flex items-center gap-6 shrink-0">
                <div className="hidden md:block text-right">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Category</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300 capitalize">{c.category.replace('_', ' ')}</p>
                </div>
                <div className="hidden sm:block text-right">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Priority</p>
                  <Badge className={cn("px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider", PRIORITY_COLORS[c.priority])}>
                    {c.priority}
                  </Badge>
                </div>
                <div className="h-10 w-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-brand-500 group-hover:text-white transition-all">
                  <HiOutlineChevronRight className="h-5 w-5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
