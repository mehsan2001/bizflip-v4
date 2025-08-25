import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Upload, Search } from 'lucide-react';

const CTASection: React.FC = () => {
  return (
    <section className="py-20 bg-primary" data-testid="cta-section">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
        <h2 className="text-3xl lg:text-4xl font-bold mb-6" data-testid="text-cta-title">
          Ready to Start Your Business Journey?
        </h2>
        <p className="text-xl text-blue-100 mb-8 leading-relaxed" data-testid="text-cta-description">
          Join thousands of successful entrepreneurs who have found their perfect business opportunity through BizFlip.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup?role=seller">
            <Button 
              size="lg"
              className="bg-white text-primary px-8 py-4 hover:bg-gray-50 font-semibold"
              data-testid="button-seller-signup"
            >
              <Upload className="mr-3 h-5 w-5" />
              List Your Business
            </Button>
          </Link>
          <Link href="/signup?role=buyer">
            <Button 
              size="lg"
              variant="outline" 
              className="border-2 border-white text-white px-8 py-4 hover:bg-white hover:text-primary font-semibold"
              data-testid="button-buyer-signup"
            >
              <Search className="mr-3 h-5 w-5" />
              Find Opportunities
            </Button>
          </Link>
        </div>
        <p className="text-blue-200 text-sm mt-6" data-testid="text-cta-benefits">
          No registration fees • Secure platform • Expert support
        </p>
      </div>
    </section>
  );
};

export default CTASection;
