import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Layout/Header';
import Footer from '@/components/Layout/Footer';
import SellerDashboard from '@/components/Dashboard/SellerDashboard';
import BuyerDashboard from '@/components/Dashboard/BuyerDashboard';
import AdminDashboard from '@/components/Dashboard/AdminDashboard';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background" data-testid="page-dashboard-loading">
        <Header />
        <div className="flex items-center justify-center py-20">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="pt-6">
              <div className="flex items-center justify-center space-x-2">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span>Loading dashboard...</span>
              </div>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background" data-testid="page-dashboard-unauthorized">
        <Header />
        <div className="flex items-center justify-center py-20">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="pt-6">
              <div className="text-center">
                <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
                <p className="text-secondary">Please sign in to access your dashboard.</p>
              </div>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const renderDashboard = () => {
    switch (user.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'seller':
        return <SellerDashboard />;
      case 'buyer':
      default:
        return <BuyerDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background" data-testid="page-dashboard">
      <Header />
      <main className="py-8">
        {renderDashboard()}
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
