import React from 'react';
import Header from '@/components/Layout/Header';
import Footer from '@/components/Layout/Footer';
import HeroSection from '@/components/Home/HeroSection';
import StatsSection from '@/components/Home/StatsSection';
import FeaturedListings from '@/components/Home/FeaturedListings';
import ServicesSection from '@/components/Home/ServicesSection';
import ProcessSection from '@/components/Home/ProcessSection';
import TestimonialsSection from '@/components/Home/TestimonialsSection';
import CTASection from '@/components/Home/CTASection';

const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-background" data-testid="page-home">
      <Header />
      <main>
        <HeroSection />
        <StatsSection />
        <FeaturedListings />
        <ServicesSection />
        <ProcessSection />
        <TestimonialsSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
