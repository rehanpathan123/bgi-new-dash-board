import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

import { Container } from '../../../components/layouts/primitives.jsx';
import { Button } from '../../../components/ui/index.js';
import { ROUTES } from '../../../constants/routes.js';
import { fadeUp } from '../../../lib/motion.js';

export const CTA = () => (
  <section className="py-20 sm:py-28">
    <Container>
      <motion.div
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: '-80px' }}
        variants={fadeUp}
        className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-8 py-14 text-center shadow-overlay sm:px-16 sm:py-20"
      >
        {/* Decorative blobs */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-50">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-info/40 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-brand-300/30 blur-3xl" />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgb(255 255 255 / 0.18) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        <h2 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Ready to make your city more accountable?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-balance text-base text-white/80">
          Citizens get faster resolutions, admins get a smarter inbox, leadership gets the data.
          Everyone wins.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to={ROUTES.REGISTER}>
            <Button size="lg" className="bg-white text-brand-700 hover:bg-white/90">
              Create a free account
            </Button>
          </Link>
          <Link to={ROUTES.COMPLAINT_NEW}>
            <Button size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10">
              Submit a complaint
            </Button>
          </Link>
        </div>
      </motion.div>
    </Container>
  </section>
);
