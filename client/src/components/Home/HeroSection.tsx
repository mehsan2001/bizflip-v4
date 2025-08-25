import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Rocket, Search, Shield, Users } from 'lucide-react';

const HeroSection: React.FC = () => {
  return (
    <section className="bg-gradient-to-br from-primary to-blue-600 text-white" data-testid="hero-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6" data-testid="text-hero-title">
              Pakistan's Premier Business & Franchise Marketplace
            </h1>
            <p className="text-xl text-blue-100 mb-8 leading-relaxed" data-testid="text-hero-description">
              Discover profitable businesses for sale, explore franchise opportunities, and connect with verified buyers and sellers across Pakistan.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/signup">
                <Button 
                  size="lg" 
                  className="bg-white text-primary px-8 py-3 hover:bg-gray-50 font-semibold"
                  data-testid="button-start-journey"
                >
                  <Rocket className="mr-2 h-5 w-5" />
                  Start Your Journey
                </Button>
              </Link>
              <Link href="/listings">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-2 border-white text-white px-8 py-3 hover:bg-white hover:text-primary font-semibold"
                  data-testid="button-browse-listings"
                >
                  <Search className="mr-2 h-5 w-5" />
                  Browse Listings
                </Button>
              </Link>
            </div>
            <div className="flex items-center space-x-6 mt-8 text-blue-100">
              <div className="flex items-center space-x-2">
                <Shield className="text-accent w-5 h-5" />
                <span data-testid="text-verified-listings">Verified Listings</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="text-accent w-5 h-5" />
                <span data-testid="text-trusted-community">Trusted Community</span>
              </div>
            </div>
          </div>
          
          {/* Dashboard Preview */}
          <div className="hidden lg:block">
            <div className="bg-white rounded-2xl shadow-2xl p-6 transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="w-3 h-3 bg-error rounded-full"></div>
                <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                <div className="w-3 h-3 bg-accent rounded-full"></div>
              </div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                    <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded"></div>
                    </div>
                  </div>
                  <div className="h-16 bg-green-100 rounded-lg flex items-center justify-center">
                    <div className="w-6 h-6 bg-accent rounded flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded"></div>
                    </div>
                  </div>
                  <div className="h-16 bg-purple-100 rounded-lg flex items-center justify-center">
                    <div className="w-6 h-6 bg-purple-500 rounded flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded"></div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
