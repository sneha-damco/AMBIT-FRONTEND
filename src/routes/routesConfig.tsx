import { lazy, Suspense } from 'react';
import { RouteObject } from 'react-router-dom';
import AppWrapper from '@pages/AppWrapper';
import Connect from '@pages/settings/knwledge-source/Connect';
import AppLibrary from '@pages/settings/llm-configuration/AppLibrary';
import ChatReview from '@pages/settings/chat-review/ChatReview';
import UserDataScreen from '@pages/settings/user-details/UserDataScreen';
import EditChatScreen from '@pages/settings/chat-review/EditChatScreen';
import Chatbot from '@pages/chatbot';
import PublicRoute from './PublicRoute';
import PrivateRoute from './PrivateRoute';
import LoadingSpinner from '@components/LoadingSpinner';

const Login = lazy(() => import('@pages/login/Login'));
const SignUp = lazy(() => import('@pages/signup/SignUp'));

// Public routes configuration
export const publicRoutes: RouteObject[] = [
  {
    path: '/login',
    element: (
      <Suspense fallback={<LoadingSpinner />}>
        <PublicRoute>
          <Login />
        </PublicRoute>
      </Suspense>
    ),
  },
  {
    path: '/signup',
    element: (
      <Suspense fallback={<LoadingSpinner />}>
        <PublicRoute>
          <SignUp />
        </PublicRoute>
      </Suspense>
    ),
  },
];

// Private routes configuration with role-based access
export const privateRoutes: RouteObject[] = [
  {
    path: '/',
    element: <AppWrapper />,
    children: [
      {
        index: true,
        element: (
          <PrivateRoute allowedRoles={[1, 2, 3]}>
            <Chatbot />
          </PrivateRoute>
        ),
      },
      {
        path: 'knowledge-source',
        element: (
          <PrivateRoute allowedRoles={[3]}>
            <Connect />
          </PrivateRoute>
        ),
      },
      {
        path: 'llm-configure',
        element: (
          <PrivateRoute allowedRoles={[3]}>
            <AppLibrary />
          </PrivateRoute>
        ),
      },
      {
        path: 'chat-review',
        element: (
          <PrivateRoute allowedRoles={[2, 3]}>
            <ChatReview />
          </PrivateRoute>
        ),
      },
      {
        path: 'user-details',
        element: (
          <PrivateRoute allowedRoles={[3]}>
            <UserDataScreen />
          </PrivateRoute>
        ),
      },
      {
        path: 'edit-chatting/:chat_id',
        element: (
          <PrivateRoute allowedRoles={[2, 3]}>
            <EditChatScreen />
          </PrivateRoute>
        ),
      },
      {
        path: 'chat/:chat_id',
        element: (
          <PrivateRoute allowedRoles={[1, 2, 3]}>
            <Chatbot />
          </PrivateRoute>
        ),
      },
    ],
  },
];

// Dynamic routes from routeWithElementList (if needed)
export const getDynamicRoutes = (routeWithElementList: any[]): RouteObject[] => {
  return (
    routeWithElementList
      ?.filter(route => route?.route)
      .map(route => {
        const Element = route?.element;
        return {
          path: route?.route === '' ? '' : `/${route?.route}`,
          element: (
            <PrivateRoute allowedRoles={[1, 2, 3]}>
              <Element />
            </PrivateRoute>
          ),
        };
      }) || []
  );
};

// Error boundary route for handling 404s
export const errorRoutes: RouteObject[] = [
  {
    path: '*',
    element: (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='text-center'>
          <h1 className='text-4xl font-bold text-gray-900 mb-4'>404</h1>
          <p className='text-gray-600 mb-4'>Page not found</p>
          <a href='/' className='text-blue-600 hover:text-blue-800'>
            Go back home
          </a>
        </div>
      </div>
    ),
  },
];
