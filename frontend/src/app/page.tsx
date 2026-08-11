import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SmoothScrollProvider from '@/components/providers/SmoothScrollProvider';
import HeroSection from '@/components/sections/HeroSection';
import ProjectShowcaseSection from '@/components/sections/ProjectShowcaseSection';
import BeforeAfterShowcaseSection from '@/components/sections/BeforeAfterShowcaseSection';
import ServicesOverviewSection from '@/components/sections/ServicesOverviewSection';
import CostEstimatorSection from '@/components/sections/CostEstimatorSection';
import WorkProcessSection from '@/components/sections/WorkProcessSection';
import LeadFormSection from '@/components/sections/LeadFormSection';

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <div className="min-h-screen flex flex-col bg-cream-100 selection:bg-luxury-wood selection:text-white pb-14 md:pb-0">
        <Header />
        <main className="flex-grow">
          <HeroSection />
          <ProjectShowcaseSection />
          <BeforeAfterShowcaseSection />
          <ServicesOverviewSection />
          <CostEstimatorSection />
          <WorkProcessSection />
          <LeadFormSection />
        </main>
        <Footer />
      </div>
    </SmoothScrollProvider>
  );
}
