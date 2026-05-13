import { motion } from 'framer-motion';

import { Container } from '../../../components/layouts/primitives.jsx';
import { fadeUp, stagger } from '../../../lib/motion.js';

const Icon = ({ children }) => (
  <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/20">
    {children}
  </div>
);

const FEATURES = [
  {
    title: 'Multi-modal submissions',
    body: 'Text, voice, photo, or video — citizens report in whatever way is easiest.',
    icon: (
      <Icon>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M16 13H8M16 17H8M10 9H8" /></svg>
      </Icon>
    ),
  },
  {
    title: 'AI classification engine',
    body: 'NLP + computer vision categorise complaints, detect urgency, and map them to the right department.',
    icon: (
      <Icon>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M12 1v6M12 17v6M4.22 4.22l4.24 4.24M15.54 15.54l4.24 4.24M1 12h6M17 12h6M4.22 19.78l4.24-4.24M15.54 8.46l4.24-4.24" /></svg>
      </Icon>
    ),
  },
  {
    title: 'Smart routing & escalation',
    body: 'Complaints land with the right team automatically. SLA breaches trigger instant escalation.',
    icon: (
      <Icon>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
      </Icon>
    ),
  },
  {
    title: 'Duplicate detection',
    body: 'Semantic similarity + geo proximity catch repeat reports before they clog the queue.',
    icon: (
      <Icon>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
      </Icon>
    ),
  },
  {
    title: 'Real-time tracking',
    body: 'Citizens and admins see status changes live via Socket.io — no refresh required.',
    icon: (
      <Icon>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>
      </Icon>
    ),
  },
  {
    title: 'Public transparency',
    body: 'Open dashboards, heatmaps, and resolution metrics — every department is held accountable.',
    icon: (
      <Icon>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
      </Icon>
    ),
  },
];

export const Features = () => (
  <section className="py-20 sm:py-28">
    <Container>
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-2xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Platform capabilities
        </p>
        <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
          A complete grievance pipeline, end to end
        </h2>
        <p className="mt-4 text-balance text-base text-fg-muted">
          Six core capabilities that turn a static complaint inbox into an accountable,
          AI-driven civic platform.
        </p>
      </div>

      <motion.div
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: '-80px' }}
        {...stagger(0.05)}
        className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {FEATURES.map((f) => (
          <motion.article
            key={f.title}
            variants={fadeUp}
            className="group relative rounded-2xl border border-line bg-surface p-6 transition-all duration-med ease-soft hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lifted"
          >
            {f.icon}
            <h3 className="text-base font-semibold tracking-tight text-fg">{f.title}</h3>
            <p className="mt-1.5 text-sm text-fg-muted">{f.body}</p>
          </motion.article>
        ))}
      </motion.div>
    </Container>
  </section>
);
