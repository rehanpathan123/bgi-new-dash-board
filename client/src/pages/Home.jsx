import { useEffect } from 'react';

import {
  AIWorkflow,
  CTA,
  Features,
  Footer,
  Hero,
  Stats,
  Transparency,
} from './home/sections/index.js';

const LD_JSON = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'AI-Powered Citizen Grievance System',
  applicationCategory: 'GovernmentApplication',
  operatingSystem: 'Web',
  description:
    'AI-powered citizen grievance platform that classifies, prioritises, and routes civic complaints to the right department in real time.',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  featureList: [
    'AI classification of complaints',
    'Priority detection',
    'Duplicate detection',
    'Real-time tracking',
    'Public transparency dashboard',
    'Heatmaps & analytics',
  ],
};

export default function Home() {
  useEffect(() => {
    const originalTitle = document.title;
    const descMeta = document.querySelector('meta[name="description"]');
    const originalDesc = descMeta?.getAttribute('content');

    document.title =
      'Citizen Grievance System — AI-powered civic complaints, resolved transparently';
    descMeta?.setAttribute(
      'content',
      'Report civic issues with text, voice, or photo. An AI engine classifies, prioritises, and routes complaints to the right department in real time — with a public dashboard for transparency.',
    );

    return () => {
      document.title = originalTitle;
      if (originalDesc) descMeta?.setAttribute('content', originalDesc);
    };
  }, []);

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(LD_JSON) }}
      />
      <Hero />
      <Stats />
      <Features />
      <AIWorkflow />
      <Transparency />
      <CTA />
      <Footer />
    </>
  );
}
