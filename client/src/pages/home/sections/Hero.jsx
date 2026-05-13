import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

import { Badge, Button } from '../../../components/ui/index.js';
import { Container } from '../../../components/layouts/primitives.jsx';
import { ROUTES } from '../../../constants/routes.js';
import { easing, fadeUp, stagger } from '../../../lib/motion.js';

const ArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 5l7 7-7 7" />
  </svg>
);

export const Hero = () => (
  <section className="relative isolate overflow-hidden pb-16 pt-20 sm:pb-24 sm:pt-28 lg:pt-32">
    {/* Decorative gradient orbs */}
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -top-40 left-1/2 h-[600px] w-[1100px] -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl dark:bg-brand-500/15" />
      <div className="absolute right-[-10%] top-32 h-72 w-72 rounded-full bg-info/15 blur-3xl" />
      <div className="absolute bottom-0 left-[-5%] h-64 w-64 rounded-full bg-success/15 blur-3xl" />
    </div>

    {/* Subtle dotted grid */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 opacity-40 dark:opacity-30"
      style={{
        backgroundImage:
          'radial-gradient(circle, rgb(var(--color-line-strong) / 0.6) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        maskImage:
          'radial-gradient(ellipse 60% 50% at 50% 35%, black 40%, transparent 80%)',
      }}
    />

    <Container>
      <motion.div {...stagger(0.08)} initial="initial" animate="animate" className="mx-auto max-w-3xl text-center">
        <motion.div variants={fadeUp} className="mb-5 inline-flex">
          <Badge variant="brand" size="lg" dot className="rounded-full px-3 py-1.5">
            AI-powered civic governance
          </Badge>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="text-balance text-4xl font-semibold tracking-tight text-fg sm:text-5xl lg:text-6xl"
        >
          Report civic issues.
          <br />
          <span className="bg-gradient-to-r from-brand-600 via-brand-500 to-info bg-clip-text text-transparent dark:from-brand-300 dark:via-brand-400 dark:to-info">
            Resolved transparently.
          </span>
        </motion.h1>

        <motion.p variants={fadeUp} className="mx-auto mt-5 max-w-2xl text-balance text-base text-fg-muted sm:text-lg">
          An AI engine that classifies, prioritises, and routes citizen grievances to the right
          department in seconds — with real-time tracking that holds everyone accountable.
        </motion.p>

        <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to={ROUTES.COMPLAINT_NEW}>
            <Button size="lg" rightIcon={<ArrowRight />}>Submit a complaint</Button>
          </Link>
          <Link to={ROUTES.DASHBOARD}>
            <Button size="lg" variant="outline">View public dashboard</Button>
          </Link>
        </motion.div>

        <motion.p variants={fadeUp} className="mt-5 text-xs text-fg-subtle">
          Free for citizens · Anonymous submissions supported · Multilingual
        </motion.p>
      </motion.div>

      <HeroPreview />
    </Container>
  </section>
);

/** Faux product preview — a slick "complaint just classified by AI" card mockup. */
const HeroPreview = () => (
  <motion.div
    initial={{ opacity: 0, y: 32, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.7, ease: easing.soft, delay: 0.3 }}
    className="mx-auto mt-16 max-w-4xl"
  >
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-overlay">
      {/* Window chrome */}
      <div className="flex items-center gap-1.5 border-b border-line bg-surface-2 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        <span className="ml-3 text-xs font-medium text-fg-subtle">grievance.gov.in/complaints/GRV-2026-001247</span>
      </div>

      <div className="grid gap-0 sm:grid-cols-[1.4fr_1fr]">
        {/* Left: complaint details */}
        <div className="space-y-4 border-b border-line p-6 sm:border-b-0 sm:border-r">
          <div>
            <p className="text-2xs font-medium uppercase tracking-wider text-fg-subtle">GRV-2026-001247</p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-fg">
              Pothole on MG Road causing accidents
            </h3>
            <p className="mt-2 text-sm text-fg-muted">
              Large pothole near the 1st cross junction has caused two vehicle skids this week.
              Urgent repair needed before the monsoon.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="danger" dot>High priority</Badge>
            <Badge variant="brand">Roads</Badge>
            <Badge>Bangalore</Badge>
          </div>
        </div>

        {/* Right: AI analysis panel */}
        <div className="bg-surface-2 p-6">
          <p className="text-2xs font-medium uppercase tracking-wider text-fg-subtle">AI analysis</p>
          <div className="mt-3 space-y-3">
            <Row label="Category" value="Roads" confidence={0.94} />
            <Row label="Priority" value="High" confidence={0.91} />
            <Row label="Sentiment" value="Negative" confidence={0.86} />
            <Row label="Department" value="Public Works" confidence={0.97} />
          </div>
          <div className="mt-5 rounded-lg border border-line bg-surface p-3">
            <p className="text-2xs font-medium uppercase tracking-wider text-fg-subtle">Routed in</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-fg">2.4 seconds</p>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

const Row = ({ label, value, confidence }) => (
  <div>
    <div className="flex items-center justify-between text-sm">
      <span className="text-fg-muted">{label}</span>
      <span className="font-medium text-fg">{value}</span>
    </div>
    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-surface-3">
      <div className="h-full rounded-full bg-brand-500" style={{ width: `${confidence * 100}%` }} />
    </div>
  </div>
);
