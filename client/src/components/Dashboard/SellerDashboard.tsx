import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'wouter';
import { 
  Plus, 
  Store, 
  Eye, 
  MessageSquare, 
  DollarSign,
  TrendingUp,
  FileText,
  Users,
  Star,
  Settings as SettingsIcon
} from 'lucide-react';
import Settings from './Settings';
import { BizFlipFirestore } from '@/lib/firestore';
import type { Listing } from '@shared/schema';

const SellerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(true);

  // Real data from Firestore
  const dashboardStats = {
    activeListings: myListings.filter(l => l.status === 'active').length,
    totalViews: myListings.reduce((sum, l) => sum + (l.views || 0), 0),
    totalInquiries: myListings.reduce((sum, l) => sum + (l.inquiries || 0), 0),
    totalRevenue: 0,
  };

  useEffect(() => {
    const fetchUserListings = async () => {
      if (!user?.id) return;
      
      try {
        setLoading(true);
        const listings = await BizFlipFirestore.getUserListings(user.id, true);
        setMyListings(listings);
      } catch (error) {
        console.error('Error fetching user listings:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchInquiries = async () => {
      if (!user?.id) return;
      
      try {
        setInquiriesLoading(true);
        const allInterests = await BizFlipFirestore.getInterests();
        
        // Filter interests for seller's listings
        const sellerInquiries = allInterests.filter(interest => {
          const listing = myListings.find(l => l.id === interest.listingId);
          return listing && interest.sellerId === user.id;
        });
        
        setInquiries(sellerInquiries);
      } catch (error) {
        console.error('Error fetching inquiries:', error);
      } finally {
        setInquiriesLoading(false);
      }
    };

    fetchUserListings();
    fetchInquiries();
  }, [user?.id, myListings]);

  // Removed mock inquiries - using real data from state

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getInquiryStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-800';
      case 'responded':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" data-testid="seller-dashboard">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="text-dashboard-title">
              Welcome back, {user?.name || 'Seller'}
            </h1>
            <p className="text-secondary mt-2">
              Manage your business listings and connect with potential buyers.
            </p>
          </div>
          <Link href="/create-listing">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Listing
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Active Listings</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-active-listings">
                  {dashboardStats.activeListings}
                </p>
              </div>
              <Store className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Total Views</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-total-views">
                  {dashboardStats.totalViews.toLocaleString()}
                </p>
              </div>
              <Eye className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Total Inquiries</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-total-inquiries">
                  {dashboardStats.totalInquiries}
                </p>
              </div>
              <MessageSquare className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Revenue</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-revenue">
                  Rs {dashboardStats.totalRevenue.toLocaleString()}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Manage your business listings and grow your presence
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/create-listing">
              <Button className="w-full h-16 flex-col space-y-2" data-testid="button-new-listing">
                <Plus className="w-5 h-5" />
                <span>New Listing</span>
              </Button>
            </Link>
            <Link href="/ad-packages">
              <Button variant="outline" className="w-full h-16 flex-col space-y-2" data-testid="button-promote-listing">
                <TrendingUp className="w-5 h-5" />
                <span>Promote Listing</span>
              </Button>
            </Link>
            <Link href="/valuation">
              <Button variant="outline" className="w-full h-16 flex-col space-y-2">
                <FileText className="w-5 h-5" />
                <span>Valuation Tool</span>
              </Button>
            </Link>
            <Link href="/analytics">
              <Button variant="outline" className="w-full h-16 flex-col space-y-2" data-testid="button-analytics">
                <Star className="w-5 h-5" />
                <span>Analytics</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="listings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="listings" data-testid="tab-listings">My Listings</TabsTrigger>
          <TabsTrigger value="inquiries" data-testid="tab-inquiries">Inquiries</TabsTrigger>
          <TabsTrigger value="performance" data-testid="tab-performance">Performance</TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">
            <SettingsIcon className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="listings">
          <Card>
            <CardHeader>
              <CardTitle>My Listings</CardTitle>
              <CardDescription>
                Manage your business listings and track their performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-2 text-secondary">Loading your listings...</p>
                </div>
              ) : myListings.length === 0 ? (
                <div className="text-center py-8">
                  <Store className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No listings yet</h3>
                  <p className="text-secondary mb-4">
                    Create your first listing to start attracting buyers
                  </p>
                  <Link href="/create-listing">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Listing
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {myListings.map((listing) => (
                    <div 
                      key={listing.id} 
                      className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                      data-testid={`listing-${listing.id}`}
                    >
                      <img 
                        src={listing.imageUrls?.[0] || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=300&fit=crop'} 
                        alt={listing.title}
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-1">{listing.title}</h3>
                            <p className="text-sm text-secondary mb-2">{listing.category}</p>
                            <Badge className={getStatusColor(listing.status)}>
                              {listing.status}
                            </Badge>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-primary">
                              Rs {(listing.demandPrice || listing.price || 0).toLocaleString()}
                            </p>
                            <p className="text-sm text-secondary">Asking Price</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-6 mt-4 text-sm text-secondary">
                          <div className="flex items-center space-x-1">
                            <Eye className="w-4 h-4" />
                            <span>{listing.views || 0} views</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MessageSquare className="w-4 h-4" />
                            <span>{listing.inquiries || 0} inquiries</span>
                          </div>
                          <span>Created {new Date(listing.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex flex-col space-y-2">
                        <Link href={`/listing/${listing.id}/edit`}>
                          <Button size="sm" variant="outline" data-testid={`button-edit-${listing.id}`}>
                            Edit
                          </Button>
                        </Link>
                        <Link href={`/listing/${listing.id}`}>
                          <Button size="sm" data-testid={`button-view-${listing.id}`}>
                            View
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inquiries">
          <Card>
            <CardHeader>
              <CardTitle>Recent Inquiries</CardTitle>
              <CardDescription>
                Messages and interest from potential buyers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {inquiriesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-secondary">Loading inquiries...</p>
                  </div>
                ) : inquiries.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No inquiries yet</h3>
                    <p className="text-secondary mb-4">
                      You'll receive inquiries when buyers show interest in your listings
                    </p>
                  </div>
                ) : (
                  inquiries.map((inquiry) => {
                    const listing = myListings.find(l => l.id === inquiry.listingId);
                    return (
                      <div 
                        key={inquiry.id} 
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        data-testid={`inquiry-${inquiry.id}`}>
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-medium text-gray-900">{inquiry.buyerName || 'Anonymous Buyer'}</h4>
                            <p className="text-sm text-secondary">{listing?.title || 'Listing'}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={getInquiryStatusColor(inquiry.status)}>
                              {inquiry.status}
                            </Badge>
                            <span className="text-sm text-secondary">
                              {new Date(inquiry.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <p className="text-gray-700 mb-3">{inquiry.message || 'No message provided'}</p>
                        <div className="flex space-x-2">
                          <Button size="sm" data-testid={`button-respond-${inquiry.id}`}>
                            Respond
                          </Button>
                          <Button size="sm" variant="outline" data-testid={`button-view-profile-${inquiry.id}`}>
                            View Profile
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance">
          <Card>
            <CardHeader>
              <CardTitle>Performance Overview</CardTitle>
              <CardDescription>
                Track your listing performance and engagement metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Performance Analytics</h3>
                <p className="text-secondary mb-4">
                  Detailed analytics and insights coming soon.
                </p>
                <Button variant="outline">
                  Contact Support
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="settings">
          <Settings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SellerDashboard;
