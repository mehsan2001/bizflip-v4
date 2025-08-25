import React from 'react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, Shield, MapPin, Calendar, Users, TrendingUp } from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils/helpers';
import type { Listing } from '@shared/schema';

interface ListingCardProps {
  listing: Listing;
  className?: string;
}

const ListingCard: React.FC<ListingCardProps> = ({ listing, className = '' }) => {
  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'e-commerce':
      case 'digital':
        return 'bg-blue-100 text-primary';
      case 'franchise':
        return 'bg-green-100 text-accent';
      case 'healthcare':
        return 'bg-purple-100 text-purple-600';
      case 'food & beverage':
        return 'bg-orange-100 text-orange-600';
      case 'retail':
        return 'bg-pink-100 text-pink-600';
      case 'service':
        return 'bg-indigo-100 text-indigo-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getImageUrl = () => {
    if (listing.images && Array.isArray(listing.images) && listing.images.length > 0) {
      return listing.images[0] as string;
    }
    // Fallback image based on category
    const categoryImages = {
      'e-commerce': 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=300&fit=crop',
      'digital': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
      'healthcare': 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop',
      'food & beverage': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop',
      'retail': 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
      'service': 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop',
      'manufacturing': 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=300&fit=crop',
    };
    return categoryImages[listing.category.toLowerCase() as keyof typeof categoryImages] || 
           'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=300&fit=crop';
  };

  return (
    <Card className={`overflow-hidden hover:shadow-lg transition-shadow group ${className}`} data-testid={`listing-card-${listing.id}`}>
      <div className="relative">
        <img 
          src={getImageUrl()} 
          alt={listing.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          data-testid={`img-listing-${listing.id}`}
        />
        {listing.isPremium && (
          <div className="absolute top-2 left-2">
            <Badge className="bg-yellow-500 text-white" data-testid={`badge-premium-${listing.id}`}>
              <Star className="w-3 h-3 mr-1" />
              Premium
            </Badge>
          </div>
        )}
      </div>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          <Badge className={getCategoryColor(listing.category)} data-testid={`badge-category-${listing.id}`}>
            {listing.category}
          </Badge>
          <div className="flex items-center space-x-1">
            <Shield className="text-accent w-4 h-4" />
            <span className="text-sm text-secondary font-medium">Verified</span>
          </div>
        </div>
        
        <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary transition-colors line-clamp-2" data-testid={`title-${listing.id}`}>
          {listing.title}
        </h3>
        
        <p className="text-secondary mb-4 line-clamp-2" data-testid={`description-${listing.id}`}>
          {listing.description}
        </p>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-1 text-secondary">
              <MapPin className="w-3 h-3" />
              <span>Location:</span>
            </div>
            <span className="font-semibold text-gray-900" data-testid={`location-${listing.id}`}>
              {listing.city}
            </span>
          </div>
          
          {listing.type === 'business' ? (
            <>
              {listing.monthlyRevenue && (
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1 text-secondary">
                    <TrendingUp className="w-3 h-3" />
                    <span>Monthly Revenue:</span>
                  </div>
                  <span className="font-semibold text-gray-900" data-testid={`revenue-${listing.id}`}>
                    {formatCurrency(Number(listing.monthlyRevenue))}
                  </span>
                </div>
              )}
              {listing.establishedYear && (
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1 text-secondary">
                    <Calendar className="w-3 h-3" />
                    <span>Established:</span>
                  </div>
                  <span className="font-semibold text-gray-900" data-testid={`established-${listing.id}`}>
                    {listing.establishedYear}
                  </span>
                </div>
              )}
              {listing.employees && (
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1 text-secondary">
                    <Users className="w-3 h-3" />
                    <span>Employees:</span>
                  </div>
                  <span className="font-semibold text-gray-900" data-testid={`employees-${listing.id}`}>
                    {listing.employees}
                  </span>
                </div>
              )}
            </>
          ) : (
            <>
              {listing.franchiseFee && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary">Franchise Fee:</span>
                  <span className="font-semibold text-gray-900" data-testid={`franchise-fee-${listing.id}`}>
                    {formatCurrency(Number(listing.franchiseFee))}
                  </span>
                </div>
              )}
              {listing.locations && Array.isArray(listing.locations) && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary">Locations Available:</span>
                  <span className="font-semibold text-gray-900" data-testid={`locations-${listing.id}`}>
                    {(listing.locations as string[]).join(', ')}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <div className={`text-2xl font-bold ${listing.type === 'franchise' ? 'text-accent' : 'text-primary'}`} data-testid={`price-${listing.id}`}>
              {formatCurrency(Number(listing.price))}
            </div>
            <div className="text-sm text-secondary">
              {listing.type === 'franchise' ? 'Total Investment' : 'Asking Price'}
            </div>
          </div>
          <Link href={`/listing/${listing.id}`}>
            <Button>
              {listing.type === 'franchise' ? 'Learn More' : 'View Details'}
            </Button>
          </Link>
        </div>
        
        {listing.createdAt && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs text-secondary">
              Listed {formatDate(listing.createdAt)}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ListingCard;
