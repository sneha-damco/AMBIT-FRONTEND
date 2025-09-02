import React from 'react';

const LoadingSpinner: React.FC = React.memo(() => (
  <div className='flex items-center justify-center min-h-screen'>
    <div className='animate-spin rounded-full h-16 w-16 border-b-2 border-blue-700'></div>
  </div>
));

export default LoadingSpinner;
