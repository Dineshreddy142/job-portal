import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const NotFound = () => (
  <div className="min-h-[70vh] flex items-center justify-center px-4">
    <Card className="p-10 text-center max-w-md space-y-4">
      <div className="text-6xl font-heading font-extrabold text-blue-600">404</div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Page Not Found</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="pt-2">
        <Link to="/">
          <Button>Back to Home</Button>
        </Link>
      </div>
    </Card>
  </div>
);

export default NotFound;
