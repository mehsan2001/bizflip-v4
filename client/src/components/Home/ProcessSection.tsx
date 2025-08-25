import React from 'react';
import { Store, UserCheck } from 'lucide-react';

const ProcessSection: React.FC = () => {
  const sellerSteps = [
    {
      number: 1,
      title: 'Create Your Listing',
      description: 'Upload business details, financials, and photos. Our team verifies all information for accuracy.',
    },
    {
      number: 2,
      title: 'Get Verified',
      description: 'Complete verification process and receive your trusted seller badge for better visibility.',
    },
    {
      number: 3,
      title: 'Connect with Buyers',
      description: 'Receive qualified inquiries from verified buyers and manage communications through our secure platform.',
    },
    {
      number: 4,
      title: 'Close the Deal',
      description: 'Complete the transaction with legal support and secure payment processing.',
      isSuccess: true,
    },
  ];

  const buyerSteps = [
    {
      number: 1,
      title: 'Explore Opportunities',
      description: 'Browse verified listings, use advanced filters, and save your favorite opportunities for later review.',
    },
    {
      number: 2,
      title: 'Submit Interest',
      description: 'Express serious interest and provide proof of funds to gain access to detailed financial information.',
    },
    {
      number: 3,
      title: 'Due Diligence',
      description: 'Access complete business records, conduct valuation analysis, and arrange site visits as needed.',
    },
    {
      number: 4,
      title: 'Make an Offer',
      description: 'Submit your offer and negotiate terms with seller support and legal guidance throughout the process.',
      isSuccess: true,
    },
  ];

  const StepItem: React.FC<{ step: typeof sellerSteps[0] }> = ({ step }) => (
    <div className="flex space-x-4">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
        step.isSuccess ? 'bg-accent text-white' : 'bg-primary text-white'
      }`}>
        {step.number}
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 mb-1">{step.title}</h4>
        <p className="text-secondary text-sm">{step.description}</p>
      </div>
    </div>
  );

  return (
    <section className="py-20 bg-background" data-testid="process-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4" data-testid="text-process-title">
            How BizFlip Works
          </h2>
          <p className="text-lg text-secondary max-w-2xl mx-auto" data-testid="text-process-description">
            Simple, transparent process designed to connect serious buyers with verified sellers efficiently.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* For Sellers */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100" data-testid="sellers-process">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Store className="text-primary w-4 h-4" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">For Sellers</h3>
            </div>
            <div className="space-y-6">
              {sellerSteps.map((step) => (
                <StepItem key={step.number} step={step} />
              ))}
            </div>
          </div>

          {/* For Buyers */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100" data-testid="buyers-process">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <UserCheck className="text-accent w-4 h-4" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">For Buyers</h3>
            </div>
            <div className="space-y-6">
              {buyerSteps.map((step) => (
                <StepItem key={step.number} step={step} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
