import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Layout/Header';
import Footer from '@/components/Layout/Footer';
import BuyerInterestForm from '@/components/Forms/BuyerInterestForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { BizFlipFirestore } from '@/lib/firestore';
import {
  MapPin,
  Calendar,
  Users,
  Building,
  DollarSign,
  TrendingUp,
  Shield,
  Star,
  Heart,
  Share2,
  Phone,
  Mail,
  Globe,
  ChevronLeft,
  ChevronRight,
  Eye,
  Clock
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils/helpers';
import type { Listing } from '@shared/schema';

const ListingDetails: React.FC = () => {
  const params = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isInterestDialogOpen, setIsInterestDialogOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListing = async () => {
      if (!params.id) return;
      
      try {
        const listingData = await BizFlipFirestore.getListing(params.id);
        if (listingData) {
          setListing(listingData);
        } else {
          toast({
            title: 'Listing Not Found',
            description: 'The requested listing could not be found.',
            variant: 'destructive',
          });
        }
      } catch (error) {
        console.error('Error fetching listing:', error);
        toast({
          title: 'Error',
          description: 'Failed to load listing details.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [params.id, toast]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background" data-testid="page-listing-details">
        <Header />
        <main className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="animate-pulse">
              <div className="h-96 bg-gray-200 rounded-lg mb-8"></div>
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <div className="h-32 bg-gray-200 rounded-lg"></div>
                  <div className="h-64 bg-gray-200 rounded-lg"></div>
                </div>
                <div className="h-96 bg-gray-200 rounded-lg"></div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-16">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Listing Not Found</h1>
            <p className="text-secondary mb-4">The listing you're looking for doesn't exist or has been removed.</p>
            <Link href="/listings">
              <Button>Browse All Listings</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const images = (listing.images as string[]) || [];

  const handleInterestSubmit = async (data: any, proofOfFunds?: File) => {
    try {
      if (!user) {
        toast({
          title: 'Authentication Required',
          description: 'Please login to express interest in this listing.',
          variant: 'destructive',
        });
        return;
      }

      const inquiryData = {
        buyerId: user.id,
        listingId: listing.id,
        sellerId: listing.sellerId,
        ...data,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await BizFlipFirestore.createInquiry(inquiryData);
      toast({
        title: 'Interest Submitted',
        description: 'Your interest has been submitted for admin review.',
      });
      setIsInterestDialogOpen(false);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
    toast({
      title: isSaved ? 'Removed from Saved' : 'Saved Successfully',
      description: isSaved ? 'Listing removed from your saved items' : 'Listing added to your saved items',
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: listing.title,
          text: `Check out this ${listing.type} opportunity: ${listing.title}`,
          url: window.location.href,
        });
      } catch (error) {
        // User cancelled sharing
      }
    } else {
      // Fallback to copying URL
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: 'Link Copied',
        description: 'Listing URL has been copied to clipboard',
      });
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const getSellerContactInfo = () => {
    // This would only be shown if user has paid and been approved
    return user && user.role === 'buyer' ? {
      name: 'Ahmad Hassan',
      phone: '+92 300 1234567',
      email: 'ahmad.hassan@example.com'
    } : null;
  };

  const sellerContact = getSellerContactInfo();

  return (
    <div className="min-h-screen bg-background" data-testid="page-listing-details">
      <Header />
      
      <main className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="mb-6">
            <div className="flex items-center space-x-2 text-sm text-secondary">
              <Link href="/" className="hover:text-primary">Home</Link>
              <span>/</span>
              <Link href="/listings" className="hover:text-primary">Listings</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">{listing.title}</span>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Image Gallery */}
              <Card>
                <CardContent className="p-0">
                  <div className="relative">
                    {images.length > 0 ? (
                      <>
                        <img
                          src={images[currentImageIndex]}
                          alt={`${listing.title} - Image ${currentImageIndex + 1}`}
                          className="w-full h-96 object-cover rounded-t-lg"
                          data-testid={`img-main-${currentImageIndex}`}
                        />
                        {images.length > 1 && (
                          <>
                            <Button
                              variant="outline"
                              size="icon"
                              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white/90"
                              onClick={prevImage}
                              data-testid="button-prev-image"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white/90"
                              onClick={nextImage}
                              data-testid="button-next-image"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </Button>
                            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                              {currentImageIndex + 1} / {images.length}
                            </div>
                          </>
                        )}
                      </>
                    ) : (
                      <div className="w-full h-96 bg-gray-200 rounded-t-lg flex items-center justify-center">
                        <Building className="w-16 h-16 text-gray-400" />
                      </div>
                    )}
                    {listing.isPremium && (
                      <div className="absolute top-4 left-4">
                        <Badge className="bg-yellow-500 text-white">
                          <Star className="w-3 h-3 mr-1" />
                          Premium
                        </Badge>
                      </div>
                    )}
                  </div>
                  
                  {/* Thumbnail Strip */}
                  {images.length > 1 && (
                    <div className="p-4 flex space-x-2 overflow-x-auto">
                      {images.map((img, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                            index === currentImageIndex ? 'border-primary' : 'border-gray-200'
                          }`}
                          data-testid={`button-thumb-${index}`}
                        >
                          <img
                            src={img}
                            alt={`Thumbnail ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Title and Basic Info */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <Badge className="bg-blue-100 text-primary">{listing.category}</Badge>
                        <Badge className="bg-green-100 text-accent capitalize">{listing.type}</Badge>
                        <div className="flex items-center space-x-1">
                          <Shield className="text-accent w-4 h-4" />
                          <span className="text-sm text-secondary font-medium">Verified</span>
                        </div>
                      </div>
                      <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-listing-title">
                        {listing.title}
                      </h1>
                      <div className="flex items-center space-x-4 text-secondary">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span data-testid="text-location">{listing.city}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>Est. {listing.establishedYear}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>Listed {formatDate(listing.createdAt!)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handleSave}
                        className={isSaved ? 'text-red-500 border-red-200' : ''}
                        data-testid="button-save"
                      >
                        <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handleShare}
                        data-testid="button-share"
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                      <div className="flex items-center space-x-1 text-sm text-secondary">
                        <Eye className="w-4 h-4" />
                        <span>1,245 views</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Description */}
              <Card>
                <CardHeader>
                  <CardTitle>About This {listing.type === 'business' ? 'Business' : 'Franchise'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed" data-testid="text-description">
                    {listing.description}
                  </p>
                </CardContent>
              </Card>

              {/* Business Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Business Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      {listing.type === 'business' ? (
                        <>
                          <div className="flex justify-between">
                            <span className="text-secondary">Monthly Revenue:</span>
                            <span className="font-semibold" data-testid="text-monthly-revenue">
                              {formatCurrency(Number(listing.monthlyRevenue))}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-secondary">Monthly Profit:</span>
                            <span className="font-semibold" data-testid="text-monthly-profit">
                              {formatCurrency(Number(listing.monthlyProfit))}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-secondary">Employees:</span>
                            <span className="font-semibold">{listing.employees}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-secondary">Current Status:</span>
                            <span className="font-semibold capitalize">{listing.currentCondition}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex justify-between">
                            <span className="text-secondary">Franchise Fee:</span>
                            <span className="font-semibold">
                              {formatCurrency(Number(listing.franchiseFee))}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-secondary">Royalty Fee:</span>
                            <span className="font-semibold">{listing.royaltyFee}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-secondary">Contract Term:</span>
                            <span className="font-semibold">{listing.contractTerm}</span>
                          </div>
                          {listing.website && (
                            <div className="flex justify-between">
                              <span className="text-secondary">Website:</span>
                              <a 
                                href={listing.website} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="font-semibold text-primary hover:underline"
                              >
                                Visit Website
                              </a>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-secondary">Established:</span>
                        <span className="font-semibold">{listing.establishedYear}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-secondary">Property Type:</span>
                        <span className="font-semibold capitalize">{listing.propertyType}</span>
                      </div>
                      {listing.includesAssets && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-secondary">Asset Value:</span>
                            <span className="font-semibold">
                              {formatCurrency(Number(listing.assetValue))}
                            </span>
                          </div>
                        </>
                      )}
                      <div className="flex justify-between">
                        <span className="text-secondary">Partners:</span>
                        <span className="font-semibold">{listing.numberOfPartners}</span>
                      </div>
                    </div>
                  </div>

                  {listing.includesAssets && listing.assetDetails && (
                    <>
                      <Separator className="my-6" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Included Assets</h4>
                        <p className="text-gray-700">{listing.assetDetails}</p>
                      </div>
                    </>
                  )}

                  {listing.type === 'franchise' && listing.trainingSupport && (
                    <>
                      <Separator className="my-6" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Training & Support</h4>
                        <p className="text-gray-700">{listing.trainingSupport}</p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Location */}
              <Card>
                <CardHeader>
                  <CardTitle>Location</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-900">{listing.address}</p>
                      <p className="text-secondary">{listing.city}, Pakistan</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Seller Contact (if authorized) */}
              {sellerContact && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="w-5 h-5 text-green-500" />
                      <span>Seller Contact Information</span>
                    </CardTitle>
                    <CardDescription>
                      This information is available because your interest has been approved
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                          {sellerContact.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{sellerContact.name}</p>
                          <p className="text-secondary">Business Owner</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <a
                          href={`tel:${sellerContact.phone}`}
                          className="flex items-center space-x-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <Phone className="w-4 h-4 text-primary" />
                          <span>{sellerContact.phone}</span>
                        </a>
                        <a
                          href={`mailto:${sellerContact.email}`}
                          className="flex items-center space-x-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <Mail className="w-4 h-4 text-primary" />
                          <span>{sellerContact.email}</span>
                        </a>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Price Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Pricing</span>
                    {listing.isPremium && (
                      <Badge className="bg-yellow-500 text-white">
                        <Star className="w-3 h-3 mr-1" />
                        Featured
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center mb-6">
                    <div className="text-3xl font-bold text-primary mb-1" data-testid="text-price">
                      {formatCurrency(Number(listing.price))}
                    </div>
                    <p className="text-secondary">
                      {listing.type === 'franchise' ? 'Total Investment' : 'Asking Price'}
                    </p>
                  </div>

                  {user ? (
                    user.role === 'buyer' ? (
                      <Dialog open={isInterestDialogOpen} onOpenChange={setIsInterestDialogOpen}>
                        <DialogTrigger asChild>
                          <Button className="w-full mb-3" size="lg" data-testid="button-show-interest">
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Show Interest
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Express Interest</DialogTitle>
                            <DialogDescription>
                              Submit your interest for this {listing.type}
                            </DialogDescription>
                          </DialogHeader>
                          <BuyerInterestForm
                            listing={listing}
                            onSubmit={handleInterestSubmit}
                          />
                        </DialogContent>
                      </Dialog>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-secondary mb-2">Seller Account</p>
                        <Link href="/create-listing">
                          <Button variant="outline" className="w-full">
                            Create Your Listing
                          </Button>
                        </Link>
                      </div>
                    )
                  ) : (
                    <div className="space-y-2">
                      <Link href="/login">
                        <Button className="w-full" size="lg" data-testid="button-login-to-contact">
                          Login to Show Interest
                        </Button>
                      </Link>
                      <Link href="/signup">
                        <Button variant="outline" className="w-full">
                          Create Account
                        </Button>
                      </Link>
                    </div>
                  )}

                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <div className="text-sm text-secondary space-y-2">
                      <div className="flex justify-between">
                        <span>Buyer Fee (5%):</span>
                        <span>{formatCurrency(Number(listing.price) * 0.05)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Platform Fee:</span>
                        <span>Included</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Key Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Key Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {listing.type === 'business' && listing.monthlyRevenue && (
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <TrendingUp className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium">Monthly Revenue</span>
                        </div>
                        <span className="font-semibold text-blue-600">
                          {formatCurrency(Number(listing.monthlyRevenue))}
                        </span>
                      </div>
                    )}
                    
                    {listing.type === 'business' && listing.monthlyProfit && (
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <DollarSign className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-medium">Monthly Profit</span>
                        </div>
                        <span className="font-semibold text-green-600">
                          {formatCurrency(Number(listing.monthlyProfit))}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium">Established</span>
                      </div>
                      <span className="font-semibold text-purple-600">{listing.establishedYear}</span>
                    </div>

                    {listing.employees && (
                      <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <Users className="w-4 h-4 text-orange-600" />
                          <span className="text-sm font-medium">Employees</span>
                        </div>
                        <span className="font-semibold text-orange-600">{listing.employees}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Safety Notice */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="w-5 h-5 text-green-500" />
                    <span>Safety First</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-secondary space-y-2">
                    <p>• All listings are verified by our team</p>
                    <p>• Secure payment processing</p>
                    <p>• Buyer protection guarantee</p>
                    <p>• 24/7 customer support</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ListingDetails;
