import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import SocialProof from '@/components/landing/SocialProof';
import HowItWorks from '@/components/landing/HowItWorks';
import Features from '@/components/landing/Features';
import ChromeExtension from '@/components/landing/ChromeExtension';
import Pricing from '@/components/landing/Pricing';
import { Testimonials, Footer } from '@/components/landing/TestimonialsFooter';
import VideoIntro from '@/components/landing/VideoIntro';
import { StickyFloatingCTA, SocialProofToasts } from '@/components/landing/FloatingElements';

export default function LandingPage() {
  return (
    <main style={{ background: 'var(--bg)', position: 'relative' }}>
      <StickyFloatingCTA />
      <SocialProofToasts />
      
      <Navbar />
      <Hero />
      <SocialProof />
      <HowItWorks />
      <Features />
      <ChromeExtension />
      <Pricing />
      <Testimonials />
      <VideoIntro />
      <Footer />
    </main>
  );
}
