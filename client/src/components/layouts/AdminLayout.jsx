import { useState } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { 
  HiOutlineSquares2X2, 
  HiOutlineChartBar, 
  HiOutlineClipboardDocumentList, 
  HiOutlineMagnifyingGlass, 
  HiOutlineBell, 
  HiOutlineQueueList,
  HiOutlineCube,
  HiOutlineAdjustmentsVertical,
  HiOutlineArrowRightOnRectangle as HiOutlineLogout
} from 'react-icons/hi2';
import { ROUTES } from '../../constants/routes.js';
import { useAuth } from '../../hooks/useAuth.js';
import { cn } from '../../utils/cn.js';
import { Avatar } from '../ui/Avatar.jsx';
import { ThemeToggle } from '../ui/ThemeToggle.jsx';

const SidebarLink = ({ to, icon: Icon, children, badge }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      cn(
        'group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-brand-500/10 text-brand-500'
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
      )
    }
  >
    <div className="flex items-center gap-3">
      <Icon className="h-5 w-5" />
      <span>{children}</span>
    </div>
    {badge && (
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-500/10 text-[10px] font-bold text-brand-500 group-hover:bg-brand-500 group-hover:text-white transition-colors">
        {badge}
      </span>
    )}
  </NavLink>
);

const SectionTitle = ({ children }) => (
  <h3 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
    {children}
  </h3>
);

export const AdminLayout = () => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [searchQuery, setSearchQuery] = useState('');

  const navItems = [
    { label: 'Overview', to: ROUTES.DASHBOARD, icon: HiOutlineSquares2X2 },
    { label: 'Classify Grievance', to: ROUTES.CLASSIFY, icon: HiOutlineAdjustmentsVertical, badge: '8' },
    { label: 'Analytics', to: ROUTES.ANALYTICS, icon: HiOutlineChartBar },
    { label: 'My Complaints', to: ROUTES.COMPLAINTS, icon: HiOutlineClipboardDocumentList },
  ];

  const queueItems = [
    { label: 'Pending', to: ROUTES.PENDING, icon: HiOutlineQueueList, badge: '4' },
    { label: 'Resolved', to: ROUTES.RESOLVED, icon: HiOutlineCube },
    { label: 'High Priority', to: ROUTES.HIGH_PRIORITY, icon: HiOutlineBell, badge: '2' },
  ];

  const departments = [
    { label: 'Water Works', to: '/dept/water' },
    { label: 'PWD / Roads', to: '/dept/roads' },
  ];

  return (
    <div className="flex h-screen bg-[#F8FAFC] dark:bg-[#0F172A] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E293B]">
        <div className="p-6">
          <Link to={ROUTES.HOME} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/20">
              <span className="text-xl font-bold italic">GS</span>
            </div>
            <div>
              <h2 className="text-sm font-bold leading-none text-slate-900 dark:text-white">GrievAI</h2>
              <p className="mt-1 text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-tighter">Citizen Grievance System</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto px-3 py-4">
          <div>
            <SectionTitle>Navigation</SectionTitle>
            <div className="space-y-1">
              {navItems.map((item) => (
                <SidebarLink key={item.to} {...item}>{item.label}</SidebarLink>
              ))}
            </div>
          </div>

          <div>
            <SectionTitle>Queue</SectionTitle>
            <div className="space-y-1">
              {queueItems.map((item) => (
                <SidebarLink key={item.to} {...item}>{item.label}</SidebarLink>
              ))}
            </div>
          </div>

          <div>
            <SectionTitle>Departments</SectionTitle>
            <div className="space-y-1">
              {departments.map((item) => (
                <SidebarLink key={item.to} icon={HiOutlineCube} to={item.to}>{item.label}</SidebarLink>
              ))}
            </div>
          </div>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-200 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
              <span>AI Model</span>
              <span className="text-emerald-500 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Active
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">GrievAI v2.4 Active</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 flex-shrink-0 flex items-center justify-between px-8 bg-white dark:bg-[#1E293B] border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-8">
            <nav className="flex items-center gap-1">
              {['Dashboard', 'Classify', 'Analytics'].map((tab) => (
                <button
                  key={tab}
                  className={cn(
                    "px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200",
                    (pathname.toLowerCase().includes(tab.toLowerCase()) || (tab === 'Dashboard' && pathname === ROUTES.DASHBOARD))
                      ? "text-brand-500 bg-brand-500/10"
                      : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  )}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative group hidden lg:block">
              <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-brand-500 transition-colors" />
              <input
                type="text"
                placeholder="Search anything..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 h-10 pl-10 pr-4 text-sm bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-brand-500/20 transition-all outline-none text-slate-900 dark:text-white"
              />
            </div>
            
            <ThemeToggle />
            
            <button className="relative p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              <HiOutlineBell className="h-6 w-6" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500 border-2 border-white dark:border-[#1E293B]" />
            </button>

            <div className="h-8 w-px bg-slate-200 dark:border-slate-800 mx-2" />

            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 dark:text-white leading-none">{user?.name}</p>
                <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-wider">Admin Officer</p>
              </div>
              <div className="relative">
                <Avatar name={user?.name} src={user?.avatar?.url} size="md" className="ring-2 ring-brand-500/20" />
                <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#1E293B]" />
              </div>
              <button 
                onClick={logout}
                className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                title="Logout"
              >
                <HiOutlineLogout className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
