import React from 'react';
import { Shield, Calculator, FileText, Lock, Headphones, TrendingUp } from 'lucide-react';

const ServicesSection: React.FC = () => {
  const services = [
    {
      icon: Shield,
      title: 'Verified Listings',
      description: 'Every business listing is thoroughly verified by our expert team to ensure authenticity and accuracy of financial information.',
      color: 'blue',
    },
    {
      icon: Calculator,
      title: 'Business Valuation',
      description: 'Advanced valuation tools help you determine fair market value using industry standards and comparable transactions.',
      color: 'green',
    },
    {
      icon: FileText,
      title: 'Legal Templates',
      description: 'Pre-drafted agreement templates and legal documents tailored for Pakistani business transactions and regulations.',
      color: 'purple',
    },
    {
      icon: Lock,
      title: 'Secure Transactions',
      description: 'Bank-level security with encrypted data storage and secure payment verification processes for all transactions.',
      color: 'yellow',
    },
    {
      icon: Headphones,
      title: 'Expert Support',
      description: 'Dedicated support team with business acquisition expertise to guide you through every step of the process.',
      color: 'red',
    },
    {
      icon: TrendingUp,
      title: 'Market Analytics',
      description: 'Comprehensive market insights and analytics to help you make informed decisions about pricing and timing.',
      color: 'indigo',
    },
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: 'bg-blue-100 text-primary group-hover:bg-primary group-hover:text-white',
      green: 'bg-green-100 text-accent group-hover:bg-accent group-hover:text-white',
      purple: 'bg-purple-100 text-purple-600 group-hover:bg-purple-600 group-hover:text-white',
      yellow: 'bg-yellow-100 text-yellow-600 group-hover:bg-yellow-500 group-hover:text-white',
      red: 'bg-red-100 text-red-500 group-hover:bg-red-500 group-hover:text-white',
      indigo: 'bg-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  return (
    <section className="py-20 bg-white" data-testid="services-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4" data-testid="text-services-title">
            Why Choose BizFlip?
          </h2>
          <p className="text-lg text-secondary max-w-2xl mx-auto" data-testid="text-services-description">
            We provide comprehensive tools and services to make buying and selling businesses safe, transparent, and successful.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div 
              key={index} 
              className="text-center group" 
              data-testid={`service-card-${index}`}
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-colors ${getColorClasses(service.color)}`}>
                <service.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4" data-testid={`service-title-${index}`}>
                {service.title}
              </h3>
              <p className="text-secondary leading-relaxed" data-testid={`service-description-${index}`}>
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
