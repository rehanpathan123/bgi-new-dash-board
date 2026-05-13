import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  HiOutlineChevronLeft, 
  HiOutlineClock, 
  HiOutlineMapPin, 
  HiOutlineUser, 
  HiOutlineChatBubbleBottomCenterText,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineArrowPath
} from 'react-icons/hi2';
import { toast } from 'react-hot-toast';

import { complaintApi } from '../api/complaint.api.js';
import { Loader } from '../components/common/Loader.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { PRIORITY_COLORS, STATUS_COLORS, COMPLAINT_STATUS } from '../constants/complaint.js';
import { formatDate } from '../utils/formatDate.js';
import { ROUTES } from '../constants/routes.js';
import { cn } from '../utils/cn.js';
import { useAuth } from '../hooks/useAuth.js';
import { isAdmin } from '../constants/roles.js';

export default function ComplaintDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [note, setNote] = useState('');

  const fetchComplaint = async () => {
    try {
      const res = await complaintApi.get(id);
      setComplaint(res.data);
    } catch (err) {
      toast.error('Failed to load grievance details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      await complaintApi.updateStatus(id, { status: newStatus, note });
      toast.success(`Status updated to ${newStatus.replace('_', ' ')}`);
      setNote('');
      fetchComplaint();
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <Loader label="Fetching grievance details..." />;
  if (!complaint) return (
    <div className="flex flex-col items-center justify-center py-20">
      <p className="text-slate-500 font-bold">Grievance not found.</p>
      <Link to={ROUTES.COMPLAINTS} className="mt-4 text-brand-500 font-bold hover:underline">Back to queue</Link>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      {/* Breadcrumbs */}
      <Link to={ROUTES.COMPLAINTS} className="flex items-center gap-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors group">
        <HiOutlineChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        <span className="text-xs font-bold uppercase tracking-widest">Back to queue</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800/50">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <Badge className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider", STATUS_COLORS[complaint.status])}>
                  {complaint.status.replace('_', ' ')}
                </Badge>
                <Badge className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider", PRIORITY_COLORS[complaint.priority])}>
                  {complaint.priority} Priority
                </Badge>
              </div>
              <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-4 leading-tight">{complaint.title}</h1>
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2 text-slate-400">
                  <HiOutlineClock className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-widest">{formatDate(complaint.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <HiOutlineMapPin className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-widest capitalize">{complaint.category.replace('_', ' ')}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <HiOutlineUser className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-widest">By {complaint.user?.name || 'Citizen'}</span>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{complaint.description}</p>
              </div>

              {complaint.media?.length > 0 && (
                <div className="mt-10">
                  <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">Attachments</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {complaint.media.map((m) => (
                      <div key={m.publicId} className="group relative aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer">
                        {m.type === 'image' ? (
                          <img src={m.url} alt="" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-[10px] font-bold text-slate-400">
                            {m.type.toUpperCase()} FILE
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <a href={m.url} target="_blank" rel="noreferrer" className="text-white text-xs font-bold underline">View Full</a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* AI Analysis (Mock/Placeholder) */}
          <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-10 w-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                <HiOutlineArrowPath className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm font-black text-indigo-900 dark:text-indigo-100 uppercase tracking-wider">AI Intelligence Insight</h3>
                <p className="text-xs font-bold text-indigo-500 uppercase tracking-tight">GrievAI v2.4 Analysis</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Classification Confidence</span>
                <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">98.2%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: '98.2%' }} />
              </div>
              <p className="text-xs leading-relaxed text-indigo-900/70 dark:text-indigo-100/60 font-medium italic">
                &quot;Based on image analysis and text processing, this report has been automatically routed to the PWD/Roads department with high priority. Duplicate check: 0 similar reports found in this ward.&quot;
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-6">
          {isAdmin(user?.role) && (
            <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-6">Take Action</h3>
              <div className="space-y-4">
                <textarea
                  placeholder="Add an internal note..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full h-24 p-4 text-sm bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-brand-500/20 transition-all outline-none text-slate-900 dark:text-white resize-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <button
                    disabled={updating}
                    onClick={() => handleStatusUpdate(COMPLAINT_STATUS.RESOLVED)}
                    className="flex items-center justify-center gap-2 h-11 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50"
                  >
                    <HiOutlineCheckCircle className="h-4 w-4" />
                    Resolve
                  </button>
                  <button
                    disabled={updating}
                    onClick={() => handleStatusUpdate(COMPLAINT_STATUS.REJECTED)}
                    className="flex items-center justify-center gap-2 h-11 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50"
                  >
                    <HiOutlineXCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
                <button
                  disabled={updating}
                  onClick={() => handleStatusUpdate(COMPLAINT_STATUS.IN_PROGRESS)}
                  className="w-full h-11 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  Mark In Progress
                </button>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-6">Activity Timeline</h3>
            <ol className="space-y-6">
              {complaint.history?.map((h, i) => (
                <li key={i} className="relative pl-6 pb-6 last:pb-0">
                  {i !== complaint.history.length - 1 && (
                    <div className="absolute left-[3px] top-4 bottom-0 w-[2px] bg-slate-100 dark:bg-slate-800" />
                  )}
                  <div className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-brand-500 shadow-[0_0_0_4px_rgba(59,130,246,0.1)]" />
                  <div className="space-y-1">
                    <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">{h.status.replace('_', ' ')}</p>
                    {h.note && <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{h.note}</p>}
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{formatDate(h.changedAt)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
