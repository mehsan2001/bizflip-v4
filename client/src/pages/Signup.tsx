import React from 'react';
import { Link } from 'wouter';
import { TrendingUp } from 'lucide-react';
import SignupForm from '@/components/Auth/SignupForm';

const Signup: React.FC = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8" data-testid="page-signup">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex justify-center items-center space-x-2 mb-8">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <TrendingUp className="text-white w-4 h-4" />
          </div>
          <span className="text-xl font-bold text-gray-900">BizFlip</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <SignupForm />
      </div>
    </div>
  );
};

export default Signup;
