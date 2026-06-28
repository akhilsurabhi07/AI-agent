import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import Features from '@/components/landing/Features';
import ChromeExtension from '@/components/landing/ChromeExtension';
import Pricing from '@/components/landing/Pricing';
import { Testimonials, Footer } from '@/components/landing/TestimonialsFooter';
import VideoWidget from '@/components/landing/VideoWidget';

export default function LandingPage() {
  return (
    <main style={{ background: 'var(--bg)' }}>
      <Navbar />
      <Hero />
      <Features />
      <ChromeExtension />
      <Pricing />
      <Testimonials />
      <Footer />
      <VideoWidget />
    </main>
  );
}
