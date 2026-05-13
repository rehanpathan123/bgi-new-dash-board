import { Link } from 'react-router-dom';

import { Container } from '../../../components/layouts/primitives.jsx';
import { ROUTES } from '../../../constants/routes.js';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Submit a complaint', to: ROUTES.COMPLAINT_NEW },
      { label: 'Public dashboard', to: ROUTES.DASHBOARD },
      { label: 'Complaints', to: ROUTES.COMPLAINTS },
      { label: 'Analytics', to: ROUTES.ANALYTICS },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'How AI classification works', href: '#how-it-works' },
      { label: 'API reference', href: '#api' },
      { label: 'Status', href: '#status' },
      { label: 'Changelog', href: '#changelog' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'For municipalities', href: '#partners' },
      { label: 'Contact', href: '#contact' },
      { label: 'Press kit', href: '#press' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', href: '#privacy' },
      { label: 'Terms of service', href: '#terms' },
      { label: 'Data handling', href: '#data' },
      { label: 'Accessibility', href: '#a11y' },
    ],
  },
];

export const Footer = () => (
  <footer className="border-t border-line bg-surface">
    <Container>
      <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Link to={ROUTES.HOME} className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 font-semibold text-white shadow-soft">
              G
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-fg">Grievance</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-fg-muted">
            AI-powered civic grievance management for transparent, accountable governance.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <SocialLink label="GitHub" href="#github" />
            <SocialLink label="Twitter" href="#twitter" />
            <SocialLink label="LinkedIn" href="#linkedin" />
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="text-2xs font-semibold uppercase tracking-wider text-fg-subtle">
              {col.title}
            </p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.to ? (
                    <Link
                      to={l.to}
                      className="text-sm text-fg-muted transition-colors duration-fast ease-soft hover:text-fg"
                    >
                      {l.label}
                    </Link>
                  ) : (
                    <a
                      href={l.href}
                      className="text-sm text-fg-muted transition-colors duration-fast ease-soft hover:text-fg"
                    >
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-line py-6 text-xs text-fg-subtle sm:flex-row">
        <p>© {new Date().getFullYear()} Citizen Grievance System. All rights reserved.</p>
        <p className="opacity-70">Built with React, Node.js, and a lot of Socket.io.</p>
      </div>
    </Container>
  </footer>
);

const SocialLink = ({ label, href }) => (
  <a
    href={href}
    aria-label={label}
    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-fg-muted transition-colors duration-fast ease-soft hover:border-line-strong hover:bg-surface-2 hover:text-fg"
  >
    <span className="text-2xs font-semibold">{label[0]}</span>
  </a>
);
