import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { BizFlipFirestore } from '@/lib/firestore';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  Building, 
  Users, 
  CreditCard, 
  TrendingUp,
  DollarSign,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Check,
  X
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState('overview');
  const [dashboardStats, setDashboardStats] = useState({
    pendingListings: 0,
    pendingInterests: 0,
    pendingPayments: 0,
    totalUsers: 0,
    totalListings: 0,
    totalRevenue: 0,
  });
  const [pendingListings, setPendingListings] = useState<any[]>([]);
  const [pendingInterests, setPendingInterests] = useState<any[]>([]);
  const [pendingPayments, setPendingPayments] = useState<any[]>([]);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        
        // Fetch all pending items
        const [listings, interests, payments, users, allListings, allTransactions] = await Promise.all([
          BizFlipFirestore.getPendingListings(),
          BizFlipFirestore.getPendingInterests(),
          BizFlipFirestore.getPendingPayments(),
          BizFlipFirestore.getAllUsers(),
          BizFlipFirestore.getAllListings(),
          BizFlipFirestore.getAllTransactions(),
        ]);

        setPendingListings(listings);
        setPendingInterests(interests);
        setPendingPayments(payments);
        setRecentUsers(users.slice(0, 10)); // Get last 10 users
        
        // Calculate dashboard stats
        setDashboardStats({
          pendingListings: listings.length,
          pendingInterests: interests.length,
          pendingPayments: payments.length,
          totalUsers: users.length,
          totalListings: allListings.length,
          totalRevenue: allTransactions.reduce((sum, t) => sum + (t.amount || 0), 0),
        });
        
      } catch (error) {
        console.error('Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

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

  const handleApproveListing = (listingId: number) => {
    // API call to approve listing
    console.log('Approving listing:', listingId);
  };

  const handleRejectListing = (listingId: number) => {
    // API call to reject listing
    console.log('Rejecting listing:', listingId);
  };

  const handleApproveInterest = (interestId: number) => {
    // API call to approve interest
    console.log('Approving interest:', interestId);
  };

  const handleRejectInterest = (interestId: number) => {
    // API call to reject interest
    console.log('Rejecting interest:', interestId);
  };

  const handleVerifyPayment = (paymentId: number) => {
    // API call to verify payment
    console.log('Verifying payment:', paymentId);
  };

  const handleRejectPayment = (paymentId: number) => {
    // API call to reject payment
    console.log('Rejecting payment:', paymentId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" data-testid="admin-dashboard">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900" data-testid="text-dashboard-title">
          Admin Dashboard
        </h1>
        <p className="text-secondary mt-2">
          Manage listings, user interests, payments, and platform operations.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Pending Listings</p>
                <p className="text-2xl font-bold text-yellow-600" data-testid="stat-pending-listings">
                  {dashboardStats.pendingListings}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Pending Interests</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="stat-pending-interests">
                  {dashboardStats.pendingInterests}
                </p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Pending Payments</p>
                <p className="text-2xl font-bold text-orange-600" data-testid="stat-pending-payments">
                  {dashboardStats.pendingPayments}
                </p>
              </div>
              <CreditCard className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Total Users</p>
                <p className="text-2xl font-bold text-purple-600" data-testid="stat-total-users">
                  {dashboardStats.totalUsers.toLocaleString()}
                </p>
              </div>
              <Users className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Total Listings</p>
                <p className="text-2xl font-bold text-green-600" data-testid="stat-total-listings">
                  {dashboardStats.totalListings}
                </p>
              </div>
              <Building className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Platform Revenue</p>
                <p className="text-2xl font-bold text-primary" data-testid="stat-total-revenue">
                  Rs {dashboardStats.totalRevenue.toLocaleString()}
                </p>
              </div>
              <CreditCard className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="listings" data-testid="tab-listings">Listings</TabsTrigger>
          <TabsTrigger value="interests" data-testid="tab-interests">Interests</TabsTrigger>
          <TabsTrigger value="payments" data-testid="tab-payments">Payments</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest platform activities requiring attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 rounded-lg border border-gray-100">
                    <Clock className="w-5 h-5 text-yellow-500" />
                    <div className="flex-1">
                      <p className="font-medium">New listing submitted</p>
                      <p className="text-sm text-secondary">"Modern E-commerce Store" by Ahmad Hassan</p>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-lg border border-gray-100">
                    <FileText className="w-5 h-5 text-blue-500" />
                    <div className="flex-1">
                      <p className="font-medium">Interest submitted</p>
                      <p className="text-sm text-secondary">Muhammad Ali interested in E-commerce Store</p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">Review</Badge>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-lg border border-gray-100">
                    <CreditCard className="w-5 h-5 text-green-500" />
                    <div className="flex-1">
                      <p className="font-medium">Payment received</p>
                      <p className="text-sm text-secondary">Rs 125,000 buyer fee from Muhammad Ali</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Verify</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common administrative tasks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-3">
                  <Button className="w-full justify-start" data-testid="button-review-listings">
                    <Building className="w-4 h-4 mr-2" />
                    Review Pending Listings ({dashboardStats.pendingListings})
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-approve-interests">
                    <FileText className="w-4 h-4 mr-2" />
                    Approve Interests ({dashboardStats.pendingInterests})
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-verify-payments">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Verify Payments ({dashboardStats.pendingPayments})
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-manage-users">
                    <Users className="w-4 h-4 mr-2" />
                    Manage Users
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="listings">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Pending Listings</CardTitle>
                  <CardDescription>Review and approve new business listings</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search listings..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                      data-testid="input-search-listings"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingListings.map((listing) => (
                    <TableRow key={listing.id} data-testid={`listing-row-${listing.id}`}>
                      <TableCell className="font-medium">{listing.title}</TableCell>
                      <TableCell>{listing.seller}</TableCell>
                      <TableCell className="capitalize">{listing.type}</TableCell>
                      <TableCell>{listing.category}</TableCell>
                      <TableCell>Rs {listing.price.toLocaleString()}</TableCell>
                      <TableCell>{listing.submittedDate}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(listing.status)}>
                          {listing.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" data-testid={`button-actions-${listing.id}`}>
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleApproveListing(listing.id)}>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRejectListing(listing.id)}>
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="interests">
          <Card>
            <CardHeader>
              <CardTitle>Pending Interests</CardTitle>
              <CardDescription>Review buyer interests and approve access</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Listing</TableHead>
                    <TableHead>Offer Price</TableHead>
                    <TableHead>Proof of Funds</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingInterests.map((interest) => (
                    <TableRow key={interest.id} data-testid={`interest-row-${interest.id}`}>
                      <TableCell className="font-medium">{interest.buyer}</TableCell>
                      <TableCell>{interest.listing}</TableCell>
                      <TableCell>Rs {interest.offerPrice.toLocaleString()}</TableCell>
                      <TableCell>
                        {interest.hasProofOfFunds ? (
                          <Badge className="bg-green-100 text-green-800">✓ Provided</Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800">Not provided</Badge>
                        )}
                      </TableCell>
                      <TableCell>{interest.submittedDate}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(interest.status)}>
                          {interest.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" data-testid={`button-interest-actions-${interest.id}`}>
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleApproveInterest(interest.id)}>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRejectInterest(interest.id)}>
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Pending Payments</CardTitle>
              <CardDescription>Verify payment proofs and process transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingPayments.map((payment) => (
                    <TableRow key={payment.id} data-testid={`payment-row-${payment.id}`}>
                      <TableCell className="font-medium">{payment.user}</TableCell>
                      <TableCell className="capitalize">{payment.type.replace('_', ' ')}</TableCell>
                      <TableCell>Rs {payment.amount.toLocaleString()}</TableCell>
                      <TableCell>{payment.referenceNumber}</TableCell>
                      <TableCell>{payment.submittedDate}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(payment.status)}>
                          {payment.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" data-testid={`button-payment-actions-${payment.id}`}>
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleVerifyPayment(payment.id)}>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Verify
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRejectPayment(payment.id)}>
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Eye className="w-4 h-4 mr-2" />
                              View Proof
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>Manage user accounts and verification status</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Join Date</TableHead>
                    <TableHead>Verified</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentUsers.map((user) => (
                    <TableRow key={user.id} data-testid={`user-row-${user.id}`}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell className="capitalize">{user.role}</TableCell>
                      <TableCell>{user.joinDate}</TableCell>
                      <TableCell>
                        {user.isVerified ? (
                          <Badge className="bg-green-100 text-green-800">Verified</Badge>
                        ) : (
                          <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" data-testid={`button-user-actions-${user.id}`}>
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <UserCheck className="w-4 h-4 mr-2" />
                              {user.isVerified ? 'Remove Verification' : 'Verify User'}
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Eye className="w-4 h-4 mr-2" />
                              View Profile
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
