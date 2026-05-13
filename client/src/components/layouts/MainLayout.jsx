import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { ROUTES } from '../../constants/routes.js';
import { isAdmin } from '../../constants/roles.js';
import { useAuth } from '../../hooks/useAuth.js';
import { cn } from '../../utils/cn.js';
import { NotificationBell } from '../notifications/NotificationBell.jsx';
import { Avatar } from '../ui/Avatar.jsx';
import { Button } from '../ui/Button.jsx';
import { ThemeToggle } from '../ui/ThemeToggle.jsx';

import { Container } from './primitives.jsx';

const navItem = ({ isActive }) =>
  cn(
    'rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-fast ease-soft',
    isActive
      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
      : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
  );

export const MainLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isLanding = pathname === ROUTES.HOME;

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <header className="glass sticky top-0 z-30 border-b">
        <Container>
          <div className="flex h-16 items-center justify-between">
            <Link to={ROUTES.HOME} className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 font-semibold text-white shadow-soft">
                G
              </span>
              <span className="text-[15px] font-semibold tracking-tight text-fg">Grievance</span>
            </Link>

            <nav className="hidden gap-1 md:flex">
              <NavLink to={ROUTES.DASHBOARD} className={navItem}>Dashboard</NavLink>
              <NavLink to={ROUTES.COMPLAINTS} className={navItem}>Complaints</NavLink>
              <NavLink to={ROUTES.COMPLAINT_NEW} className={navItem}>Submit</NavLink>
              {isAdmin(user?.role) && (
                <NavLink to={ROUTES.ANALYTICS} className={navItem}>Analytics</NavLink>
              )}
            </nav>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              {user ? (
                <>
                  <NotificationBell />
                  <div className="hidden items-center gap-2 sm:flex">
                    <Avatar name={user.name} src={user.avatar?.url} size="sm" />
                    <span className="text-sm font-medium text-fg">{user.name.split(' ')[0]}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleLogout}>
                    Logout
                  </Button>
                </>
              ) : (
                <Link to={ROUTES.LOGIN}>
                  <Button size="sm">Sign in</Button>
                </Link>
              )}
            </div>
          </div>
        </Container>
      </header>

      <main className="flex-1">
        {isLanding ? (
          <Outlet />
        ) : (
          <Container className="py-8">
            <Outlet />
          </Container>
        )}
      </main>

      {!isLanding && (
        <footer className="border-t border-line bg-surface">
          <Container>
            <div className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-fg-subtle sm:flex-row">
              <p>© {new Date().getFullYear()} Citizen Grievance System</p>
              <p className="opacity-70">Built with React, Tailwind &amp; Socket.io</p>
            </div>
          </Container>
        </footer>
      )}
    </div>
  );
};
