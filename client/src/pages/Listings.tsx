import React, { useState, useEffect } from 'react';
import { useSearch } from 'wouter';
import Header from '@/components/Layout/Header';
import Footer from '@/components/Layout/Footer';
import ListingCard from '@/components/Listings/ListingCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Filter, SlidersHorizontal, MapPin, DollarSign, Building, Store } from 'lucide-react';
import { PAKISTANI_CITIES, BUSINESS_CATEGORIES } from '@/utils/constants';
import type { Listing } from '@shared/schema';
import { BizFlipFirestore } from '@/lib/firestore';

const Listings: React.FC = () => {
  const search = useSearch();
  const urlParams = new URLSearchParams(search);
  const initialType = urlParams.get('type') as 'business' | 'franchise' || 'business';

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [listingType, setListingType] = useState<'all' | 'business' | 'franchise'>(initialType === 'franchise' ? 'franchise' : 'all');

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      setError(null);
      try {
        const fetchedListings = await BizFlipFirestore.getListings({ status: 'approved' });
        setListings(fetchedListings as Listing[]);
      } catch (err) {
        setError('Failed to fetch listings. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || listing.category === selectedCategory;
    const matchesCity = selectedCity === 'all' || listing.city === selectedCity;
    const matchesType = listingType === 'all' || listing.type === listingType;
    
    let matchesPrice = true;
    if (priceRange !== 'all') {
      const price = Number(listing.price);
      switch (priceRange) {
        case 'under-1m':
          matchesPrice = price < 1000000;
          break;
        case '1m-5m':
          matchesPrice = price >= 1000000 && price < 5000000;
          break;
        case '5m-10m':
          matchesPrice = price >= 5000000 && price < 10000000;
          break;
        case 'over-10m':
          matchesPrice = price >= 10000000;
          break;
      }
    }

    return matchesSearch && matchesCategory && matchesCity && matchesType && matchesPrice;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedCity('all');
    setPriceRange('all');
    setListingType('all');
  };

  const activeFiltersCount = [
    selectedCategory !== 'all',
    selectedCity !== 'all',
    priceRange !== 'all',
    listingType !== 'all',
    searchTerm !== '',
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background" data-testid="page-listings">
      <Header />
      
      <main className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4" data-testid="text-page-title">
              Business & Franchise Marketplace
            </h1>
            <p className="text-lg text-secondary">
              Discover verified businesses and franchise opportunities across Pakistan
            </p>
          </div>

          {/* Search and Filters */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <Search className="w-5 h-5" />
                    <span>Search & Filter</span>
                  </CardTitle>
                  <CardDescription>
                    Find the perfect business opportunity
                  </CardDescription>
                </div>
                {activeFiltersCount > 0 && (
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" data-testid="badge-active-filters">
                      {activeFiltersCount} filter{activeFiltersCount > 1 ? 's' : ''} active
                    </Badge>
                    <Button variant="outline" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
                      Clear All
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search businesses, franchises, categories..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search"
                  />
                </div>

                {/* Filter Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  <Select value={listingType} onValueChange={(value: any) => setListingType(value)}>
                    <SelectTrigger data-testid="select-type">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="business">Businesses</SelectItem>
                      <SelectItem value="franchise">Franchises</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {BUSINESS_CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedCity} onValueChange={setSelectedCity}>
                    <SelectTrigger data-testid="select-city">
                      <SelectValue placeholder="All Cities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Cities</SelectItem>
                      {PAKISTANI_CITIES.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={priceRange} onValueChange={setPriceRange}>
                    <SelectTrigger data-testid="select-price-range">
                      <SelectValue placeholder="All Prices" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Prices</SelectItem>
                      <SelectItem value="under-1m">Under Rs 1M</SelectItem>
                      <SelectItem value="1m-5m">Rs 1M - 5M</SelectItem>
                      <SelectItem value="5m-10m">Rs 5M - 10M</SelectItem>
                      <SelectItem value="over-10m">Over Rs 10M</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button variant="outline" className="flex items-center space-x-2" data-testid="button-advanced-filters">
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>More Filters</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Summary */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <h2 className="text-xl font-semibold text-gray-900" data-testid="text-results-count">
                {filteredListings.length} listing{filteredListings.length !== 1 ? 's' : ''} found
              </h2>
              <div className="flex items-center space-x-2">
                <Building className="w-4 h-4 text-primary" />
                <span className="text-sm text-secondary">
                  {filteredListings.filter(l => l.type === 'business').length} Businesses
                </span>
                <Store className="w-4 h-4 text-accent ml-4" />
                <span className="text-sm text-secondary">
                  {filteredListings.filter(l => l.type === 'franchise').length} Franchises
                </span>
              </div>
            </div>
            
            <Select defaultValue="newest">
              <SelectTrigger className="w-48" data-testid="select-sort">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="revenue-high">Revenue: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Listings Grid */}
          {loading ? (
            <div className="text-center py-12">
              <p>Loading listings...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-500">
              <p>{error}</p>
            </div>
          ) : filteredListings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {filteredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <div className="flex flex-col items-center space-y-4">
                  <Search className="w-16 h-16 text-gray-400" />
                  <h3 className="text-xl font-semibold text-gray-900">No listings found</h3>
                  <p className="text-secondary max-w-md">
                    Try adjusting your search criteria or filters to find more results.
                  </p>
                  <Button onClick={clearFilters} data-testid="button-clear-filters-empty">
                    Clear Filters
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Load More */}
          {filteredListings.length > 0 && (
            <div className="text-center">
              <Button variant="outline" size="lg">
                Load More Listings
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Listings;
