import React, { useState, useEffect } from 'react';
import { BizFlipFirestore } from '@/lib/firestore';

const StatsSection: React.FC = () => {
  const [stats, setStats] = useState([
    { value: '0', label: 'Active Listings', testId: 'stat-active-listings' },
    { value: 'Rs 0', label: 'Deals Facilitated', testId: 'stat-deals-facilitated' },
    { value: '0', label: 'Verified Users', testId: 'stat-verified-users' },
    { value: '0', label: 'Cities Covered', testId: 'stat-cities-covered' },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        
        // Fetch all necessary data
        const [listings, transactions, users] = await Promise.all([
          BizFlipFirestore.getListings({ status: 'approved' }),
          BizFlipFirestore.getAllTransactions(),
          BizFlipFirestore.getAllUsers(),
        ]);

        // Calculate cities from listings
        const cities = new Set(listings.map(listing => listing.location));
        
        // Calculate total revenue
        const totalRevenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);

        setStats([
          { value: listings.length.toString(), label: 'Active Listings', testId: 'stat-active-listings' },
          { value: `Rs ${(totalRevenue / 1000000).toFixed(1)}M`, label: 'Deals Facilitated', testId: 'stat-deals-facilitated' },
          { value: users.length.toString(), label: 'Verified Users', testId: 'stat-verified-users' },
          { value: cities.size.toString(), label: 'Cities Covered', testId: 'stat-cities-covered' },
        ]);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-white" data-testid="stats-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-8 bg-gray-200 rounded animate-pulse mx-auto w-16"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse mx-auto w-24"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white" data-testid="stats-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8 text-center">
          {stats.map((stat) => (
            <div key={stat.testId} className="space-y-2">
              <div 
                className="text-3xl font-bold text-primary" 
                data-testid={stat.testId}
              >
                {stat.value}
              </div>
              <div className="text-secondary font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
