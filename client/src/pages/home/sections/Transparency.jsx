import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

import { Container } from '../../../components/layouts/primitives.jsx';
import { Badge, Button } from '../../../components/ui/index.js';
import { ROUTES } from '../../../constants/routes.js';
import { fadeUp, slideUp, stagger } from '../../../lib/motion.js';

const Check = () => (
  <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const POINTS = [
  {
    title: 'Open public dashboard',
    body: 'Every (non-private) complaint is visible to anyone. No more lost reports in opaque inboxes.',
  },
  {
    title: 'Live status timeline',
    body: 'Citizens see who is working on their issue, what they did, and when — in real time.',
  },
  {
    title: 'Departmental scorecards',
    body: 'Resolution time, SLA breaches, and satisfaction scores per department. Accountability by design.',
  },
  {
    title: 'Heatmap & analytics',
    body: 'City-wide problem maps reveal infrastructure pressure points before they become crises.',
  },
];

export const Transparency = () => (
  <section className="py-20 sm:py-28">
    <Container>
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: '-80px' }}
          {...stagger(0.05)}
        >
          <motion.div variants={fadeUp}>
            <p className="text-2xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Public transparency
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
              Sunlight on every complaint
            </h2>
            <p className="mt-4 text-balance text-base text-fg-muted">
              Trust is earned by openness. The platform exposes everything — the queue, the
              actions, the times to resolve — so citizens and city leaders see the same picture.
            </p>
          </motion.div>

          <motion.ul variants={fadeUp} className="mt-8 space-y-4">
            {POINTS.map((p) => (
              <li key={p.title} className="flex items-start gap-3">
                <Check />
                <div>
                  <p className="text-sm font-semibold text-fg">{p.title}</p>
                  <p className="mt-0.5 text-sm text-fg-muted">{p.body}</p>
                </div>
              </li>
            ))}
          </motion.ul>

          <motion.div variants={fadeUp} className="mt-8">
            <Link to={ROUTES.DASHBOARD}>
              <Button variant="outline">Explore the public dashboard →</Button>
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          {...slideUp}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: '-80px' }}
        >
          <DashboardPreview />
        </motion.div>
      </div>
    </Container>
  </section>
);

/** Faux dashboard preview — animated bar chart + status pills. */
const DashboardPreview = () => {
  const bars = [40, 78, 56, 92, 64, 48, 70];
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 shadow-overlay">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-2xs font-medium uppercase tracking-wider text-fg-subtle">Last 7 days</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-fg">1,284 complaints</p>
        </div>
        <Badge variant="success" dot>Live</Badge>
      </div>

      <div className="mt-6 flex h-32 items-end gap-2">
        {bars.map((h, i) => (
          <motion.span
            key={i}
            initial={{ height: 0 }}
            whileInView={{ height: `${h}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.05 * i }}
            className="flex-1 rounded-md bg-gradient-to-t from-brand-500 to-brand-300 dark:from-brand-500 dark:to-brand-400"
          />
        ))}
      </div>

      <div className="mt-6 space-y-2.5">
        {[
          { dept: 'Public Works', value: '432', tone: 'brand' },
          { dept: 'Sanitation', value: '287', tone: 'success' },
          { dept: 'Water Supply', value: '218', tone: 'info' },
        ].map((row) => (
          <div key={row.dept} className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2 text-sm">
            <span className="text-fg-muted">{row.dept}</span>
            <span className="font-mono text-xs font-semibold text-fg">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
