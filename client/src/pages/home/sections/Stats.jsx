import { motion } from 'framer-motion';

import { Container } from '../../../components/layouts/primitives.jsx';
import { fadeUp, stagger } from '../../../lib/motion.js';

const STATS = [
  { value: '<2s', label: 'AI classification time', sub: 'From submit to routed' },
  { value: '92%', label: 'Routing accuracy', sub: 'Verified against manual review' },
  { value: '48hr', label: 'Avg resolution time', sub: '3.2× faster than baseline' },
  { value: '10+', label: 'Departments integrated', sub: 'Across roads, water, sanitation…' },
];

export const Stats = () => (
  <section className="border-y border-line bg-surface-2/50 py-14">
    <Container>
      <motion.div
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: '-80px' }}
        {...stagger(0.06)}
        className="grid grid-cols-2 gap-y-8 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-8"
      >
        {STATS.map((s) => (
          <motion.div key={s.label} variants={fadeUp} className="text-center sm:text-left">
            <p className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{s.value}</p>
            <p className="mt-1.5 text-sm font-medium text-fg">{s.label}</p>
            <p className="mt-0.5 text-xs text-fg-subtle">{s.sub}</p>
          </motion.div>
        ))}
      </motion.div>
    </Container>
  </section>
);
