import { motion } from 'framer-motion';

import { Container } from '../../../components/layouts/primitives.jsx';
import { fadeUp, stagger } from '../../../lib/motion.js';

const STEPS = [
  {
    n: '01',
    title: 'Submit',
    body: 'Citizen reports via text, voice, photo, or video. Geo-location is captured automatically.',
  },
  {
    n: '02',
    title: 'Analyse',
    body: 'NLP classifies category, detects sentiment & urgency. Vision models extract objects from images.',
  },
  {
    n: '03',
    title: 'De-duplicate',
    body: 'Hash + geo + semantic similarity catch repeat reports before they reach a queue.',
  },
  {
    n: '04',
    title: 'Route',
    body: 'Mapped to the responsible department, assigned an SLA, and pushed to the right team.',
  },
  {
    n: '05',
    title: 'Resolve',
    body: 'Status updates fan out in real-time. Citizens rate the resolution to close the loop.',
  },
];

export const AIWorkflow = () => (
  <section className="relative isolate overflow-hidden bg-surface-2/40 py-20 sm:py-28">
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 opacity-50"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at top, rgb(var(--color-brand-500) / 0.07), transparent 60%)',
      }}
    />

    <Container>
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-2xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          How the AI works
        </p>
        <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
          From submission to resolution, in five steps
        </h2>
        <p className="mt-4 text-balance text-base text-fg-muted">
          Every complaint flows through the same pipeline — transparent, auditable, and faster
          than any human-only workflow.
        </p>
      </div>

      <motion.ol
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: '-80px' }}
        {...stagger(0.07)}
        className="mt-14 grid gap-4 md:grid-cols-5"
      >
        {STEPS.map((s, i) => (
          <motion.li key={s.n} variants={fadeUp} className="relative">
            {/* Connector line between cards on desktop */}
            {i < STEPS.length - 1 && (
              <span
                aria-hidden
                className="absolute right-[-12px] top-9 hidden h-px w-6 bg-gradient-to-r from-brand-300 to-transparent md:block dark:from-brand-500/50"
              />
            )}

            <article className="h-full rounded-2xl border border-line bg-surface p-5 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 font-mono text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/20">
                  {s.n}
                </span>
                <h3 className="text-sm font-semibold tracking-tight text-fg">{s.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-fg-muted">{s.body}</p>
            </article>
          </motion.li>
        ))}
      </motion.ol>
    </Container>
  </section>
);
