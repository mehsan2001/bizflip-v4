import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'wouter';
import { BizFlipFirestore } from '@/lib/firestore';
import { 
  Search, 
  Heart, 
  FileText, 
  CreditCard, 
  CheckCircle, 
  Clock, 
  XCircle,
  TrendingUp,
  Users,
  DollarSign,
  Settings as SettingsIcon
} from 'lucide-react';
import Settings from './Settings';

const BuyerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [dashboardStats, setDashboardStats] = useState({
    savedListings: 0,
    activeInterests: 0,
    completedDeals: 0,
    totalSpent: 0,
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [savedListings, setSavedListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBuyerData = async () => {
      if (!user?.id) return;
      
      try {
        setLoading(true);
        
        // Fetch buyer interests
        const interests = await BizFlipFirestore.getBuyerInterests(user.id);
        
        // Fetch saved listings (assuming they're stored in user profile)
        const userProfile = await BizFlipFirestore.getUser(user.id);
        const savedListingIds = userProfile?.savedListings || [];
        
        // For now, we'll set basic stats based on interests
        setDashboardStats({
          savedListings: savedListingIds.length,
          activeInterests: interests.filter(i => i.status === 'pending').length,
          completedDeals: interests.filter(i => i.status === 'completed').length,
          totalSpent: interests.reduce((sum, i) => sum + (i.amountPaid || 0), 0),
        });

        // Map interests to recent activity
        const activities = interests.slice(0, 5).map((interest: any) => ({
          id: interest.id,
          type: 'interest_submitted',
          title: `Submitted interest for ${interest.listingTitle || 'Listing'}`,
          date: interest.createdAt || 'Recently',
          status: interest.status || 'pending',
        }));
        setRecentActivity(activities);

        // Mock saved listings for now - in real app, fetch by IDs
        setSavedListings([]);
        
      } catch (error) {
        console.error('Error fetching buyer data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBuyerData();
  }, [user?.id]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'verified':
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'verified':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" data-testid="buyer-dashboard-loading">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" data-testid="buyer-dashboard">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900" data-testid="text-dashboard-title">
          Welcome back, {user?.name || 'Buyer'}
        </h1>
        <p className="text-secondary mt-2">
          Manage your business interests and track your journey to business ownership.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Saved Listings</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-saved-listings">
                  {dashboardStats.savedListings}
                </p>
              </div>
              <Heart className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Active Interests</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-active-interests">
                  {dashboardStats.activeInterests}
                </p>
              </div>
              <FileText className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Completed Deals</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-completed-deals">
                  {dashboardStats.completedDeals}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Total Invested</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-total-spent">
                  Rs {dashboardStats.totalSpent.toLocaleString()}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Get started with your business search
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/listings">
              <Button className="w-full h-16 flex-col space-y-2" data-testid="button-browse-businesses">
                <Search className="w-5 h-5" />
                <span>Browse Businesses</span>
              </Button>
            </Link>
            <Link href="/listings?type=franchise">
              <Button variant="outline" className="w-full h-16 flex-col space-y-2" data-testid="button-explore-franchises">
                <TrendingUp className="w-5 h-5" />
                <span>Explore Franchises</span>
              </Button>
            </Link>
            <Link href="/saved">
              <Button variant="outline" className="w-full h-16 flex-col space-y-2" data-testid="button-view-saved">
                <Heart className="w-5 h-5" />
                <span>View Saved</span>
              </Button>
            </Link>
            <Link href="/valuation">
              <Button variant="outline" className="w-full h-16 flex-col space-y-2">
                <Users className="w-5 h-5" />
                <span>Valuation Tool</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="activity" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="activity" data-testid="tab-activity">Recent Activity</TabsTrigger>
          <TabsTrigger value="saved" data-testid="tab-saved">Saved Listings</TabsTrigger>
          <TabsTrigger value="interests" data-testid="tab-interests">My Interests</TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">
            <SettingsIcon className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                Your latest interactions and updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div 
                    key={activity.id} 
                    className="flex items-start space-x-3 p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
                    data-testid={`activity-${activity.id}`}
                  >
                    {getStatusIcon(activity.status)}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{activity.title}</p>
                      <p className="text-sm text-secondary">{activity.date}</p>
                    </div>
                    <Badge className={getStatusColor(activity.status)}>
                      {activity.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="saved">
          <Card>
            <CardHeader>
              <CardTitle>Saved Listings</CardTitle>
              <CardDescription>
                Businesses you've saved for later review
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {savedListings.map((listing) => (
                  <div 
                    key={listing.id} 
                    className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                    data-testid={`saved-listing-${listing.id}`}
                  >
                    <img 
                      src={listing.image} 
                      alt={listing.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">{listing.title}</h3>
                      <div className="flex justify-between items-center text-sm text-secondary mb-3">
                        <span>{listing.category}</span>
                        <span>{listing.location}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold text-primary">
                          Rs {listing.price.toLocaleString()}
                        </span>
                        <Link href={`/listing/${listing.id}`}>
                          <Button size="sm" data-testid={`button-view-${listing.id}`}>
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="interests">
          <Card>
            <CardHeader>
              <CardTitle>My Interests</CardTitle>
              <CardDescription>
                Track the status of your business interests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No interests yet</h3>
                <p className="text-secondary mb-4">
                  Start expressing interest in businesses to see them here.
                </p>
                <Link href="/listings">
                  <Button>
                    Browse Listings
                  </Button>
                </Link>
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

export default BuyerDashboard;
