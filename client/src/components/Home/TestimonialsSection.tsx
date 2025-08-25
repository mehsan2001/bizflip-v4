import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Star } from 'lucide-react';

const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      id: 1,
      name: 'Ahmad Hassan',
      role: 'Restaurant Owner, Lahore',
      avatar: 'AH',
      rating: 5,
      comment: 'BizFlip made it incredibly easy to sell my restaurant. The verification process gave buyers confidence, and I received multiple serious offers within weeks.',
      bgColor: 'bg-primary',
    },
    {
      id: 2,
      name: 'Sara Khan',
      role: 'Franchise Owner, Islamabad',
      avatar: 'SK',
      rating: 5,
      comment: 'Found the perfect franchise opportunity through BizFlip. The detailed financial analysis tools helped me make an informed decision with confidence.',
      bgColor: 'bg-accent',
    },
    {
      id: 3,
      name: 'Muhammad Ali',
      role: 'Business Buyer, Karachi',
      avatar: 'MA',
      rating: 5,
      comment: 'The platform\'s security and verification process made me feel safe throughout the entire transaction. Professional service from start to finish.',
      bgColor: 'bg-purple-600',
    },
  ];

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`w-4 h-4 ${index < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <section className="py-20 bg-white" data-testid="testimonials-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4" data-testid="text-testimonials-title">
            Success Stories
          </h2>
          <p className="text-lg text-secondary max-w-2xl mx-auto" data-testid="text-testimonials-description">
            Real experiences from buyers and sellers who achieved their goals through BizFlip.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <Card 
              key={testimonial.id} 
              className="bg-background border border-gray-100"
              data-testid={`testimonial-card-${testimonial.id}`}
            >
              <CardContent className="p-8">
                <div className="flex items-center space-x-1 mb-4" data-testid={`rating-${testimonial.id}`}>
                  {renderStars(testimonial.rating)}
                </div>
                <p className="text-gray-700 mb-6 leading-relaxed" data-testid={`comment-${testimonial.id}`}>
                  "{testimonial.comment}"
                </p>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className={`${testimonial.bgColor} text-white font-semibold`}>
                      {testimonial.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold text-gray-900" data-testid={`name-${testimonial.id}`}>
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-secondary" data-testid={`role-${testimonial.id}`}>
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
