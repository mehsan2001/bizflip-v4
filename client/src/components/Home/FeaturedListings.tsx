import React, { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, Star, Shield } from 'lucide-react';
import { formatCurrency } from '@/utils/helpers';
import { BizFlipFirestore } from '@/lib/firestore';

interface FeaturedListing {
  id: string;
  title: string;
  type: 'business' | 'franchise';
  category: string;
  location: string;
  price: number;
  monthlyRevenue?: number;
  monthlyProfit?: number;
  franchiseFee?: number;
  description: string;
  image: string;
  rating: number;
  isVerified: boolean;
  established?: number;
}

const FeaturedListings: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [featuredListings, setFeaturedListings] = useState<FeaturedListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedListings = async () => {
      try {
        setLoading(true);
        // Fetch approved listings and take the first 3
        const listings = await BizFlipFirestore.getListings({
          status: 'approved',
          limit: 3
        });
        
        const formattedListings: FeaturedListing[] = listings.map(listing => ({
          id: listing.id,
          title: listing.title,
          type: listing.type as 'business' | 'franchise',
          category: listing.category,
          location: listing.location,
          price: listing.price,
          monthlyRevenue: listing.monthlyRevenue,
          monthlyProfit: listing.monthlyProfit,
          franchiseFee: listing.franchiseFee,
          description: listing.description,
          image: listing.images?.[0] || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400',
          rating: 4.8, // Could be calculated from reviews
          isVerified: true, // All approved listings are verified
          established: listing.establishedYear
        }));
        
        setFeaturedListings(formattedListings);
      } catch (error) {
        console.error('Error fetching featured listings:', error);
        setFeaturedListings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedListings();
  }, []);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? featuredListings.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev === featuredListings.length - 1 ? 0 : prev + 1));
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'e-commerce':
        return 'bg-blue-100 text-primary';
      case 'franchise':
        return 'bg-green-100 text-accent';
      case 'healthcare':
        return 'bg-purple-100 text-purple-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <section className="py-20 bg-background" data-testid="featured-listings-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4" data-testid="text-featured-title">
            Featured Opportunities
          </h2>
          <p className="text-lg text-secondary max-w-2xl mx-auto" data-testid="text-featured-description">
            Discover hand-picked businesses and franchises with verified credentials and transparent financials.
          </p>
        </div>
        
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, index) => (
              <Card key={index} className="animate-pulse">
                <div className="h-48 bg-gray-200"></div>
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-3"></div>
                  <div className="h-6 bg-gray-200 rounded mb-4"></div>
                  <div className="h-16 bg-gray-200 rounded mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : featuredListings.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No featured listings available at the moment.</p>
            <Link href="/listings">
              <Button variant="outline" className="mt-4">
                Browse All Listings
              </Button>
            </Link>
          </div>
        ) : (
          <div className="relative">
            {/* Carousel Controls */}
            {featuredListings.length > 3 && (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 w-12 h-12 rounded-full shadow-lg border border-gray-200 bg-white hover:bg-gray-50 z-10"
                  onClick={handlePrevSlide}
                  data-testid="button-prev-slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 w-12 h-12 rounded-full shadow-lg border border-gray-200 bg-white hover:bg-gray-50 z-10"
                  onClick={handleNextSlide}
                  data-testid="button-next-slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </>
            )}

            {/* Listings Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-hidden">
              {featuredListings.map((listing, index) => (
                <Card 
                  key={listing.id} 
                  className="overflow-hidden hover:shadow-lg transition-shadow group"
                  data-testid={`card-listing-${listing.id}`}
                >
                  <div className="relative">
                    <img 
                      src={listing.image} 
                      alt={listing.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      data-testid={`img-listing-${listing.id}`}
                    />
                  </div>
                  <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <Badge className={getCategoryColor(listing.category)} data-testid={`badge-category-${listing.id}`}>
                      {listing.category}
                    </Badge>
                    <div className="flex items-center space-x-1">
                      {listing.isVerified ? (
                        <div className="flex items-center space-x-1" data-testid={`verified-${listing.id}`}>
                          <Shield className="text-accent w-4 h-4" />
                          <span className="text-sm text-secondary font-medium">Verified</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1 text-yellow-400" data-testid={`rating-${listing.id}`}>
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm text-secondary font-medium">{listing.rating}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary transition-colors" data-testid={`title-${listing.id}`}>
                    {listing.title}
                  </h3>
                  
                  <p className="text-secondary mb-4 line-clamp-2" data-testid={`description-${listing.id}`}>
                    {listing.description}
                  </p>
                  
                  <div className="space-y-2 mb-4">
                    {listing.type === 'business' ? (
                      <>
                        {listing.monthlyRevenue && (
                          <div className="flex justify-between text-sm">
                            <span className="text-secondary">Monthly Revenue:</span>
                            <span className="font-semibold text-gray-900" data-testid={`revenue-${listing.id}`}>
                              {formatCurrency(listing.monthlyRevenue)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm">
                          <span className="text-secondary">Location:</span>
                          <span className="font-semibold text-gray-900" data-testid={`location-${listing.id}`}>
                            {listing.location}
                          </span>
                        </div>
                        {listing.established && (
                          <div className="flex justify-between text-sm">
                            <span className="text-secondary">Established:</span>
                            <span className="font-semibold text-gray-900" data-testid={`established-${listing.id}`}>
                              {listing.established}
                            </span>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {listing.franchiseFee && (
                          <div className="flex justify-between text-sm">
                            <span className="text-secondary">Franchise Fee:</span>
                            <span className="font-semibold text-gray-900" data-testid={`franchise-fee-${listing.id}`}>
                              {formatCurrency(listing.franchiseFee)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm">
                          <span className="text-secondary">Locations Available:</span>
                          <span className="font-semibold text-gray-900" data-testid={`locations-${listing.id}`}>
                            {listing.location}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <div className={`text-2xl font-bold ${listing.type === 'franchise' ? 'text-accent' : 'text-primary'}`} data-testid={`price-${listing.id}`}>
                        {formatCurrency(listing.price)}
                      </div>
                      <div className="text-sm text-secondary">
                        {listing.type === 'franchise' ? 'Total Investment' : 'Asking Price'}
                      </div>
                    </div>
                    <Link href={`/listing/${listing.id}`}>
                      <Button data-testid={`button-view-details-${listing.id}`}>
                        {listing.type === 'franchise' ? 'Learn More' : 'View Details'}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
                </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/listings">
              <Button 
                variant="outline" 
                size="lg"
                className="border-2 border-primary text-primary px-8 py-3 hover:bg-primary hover:text-white font-semibold"
                data-testid="button-view-all-listings"
              >
                View All Listings
              </Button>
            </Link>
          </div>
        </div>
      )
    }
  </div>
</section>
  );
};

export default FeaturedListings;
