import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { Suspense, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadContent } from '@store/action-creators';
import { routeWithElementList } from '@utils/routeList';
import { CONNECT, DISCONNECT } from '@constants/SocketConstants';
import StatusToast from '@components/AlertToast';
import { reconnectSocket, socket } from '@socket';
import { publicRoutes, privateRoutes, getDynamicRoutes, errorRoutes } from '@routes/routesConfig';

const App = () => {
  const dispatch = useDispatch();
  const { features } = useSelector((s: any) => s?.content);
  const _routeWithElementList = routeWithElementList?.filter(route => features[route?.feature]);

  useEffect(() => {
    const handleConnect = () => {
      console.info('Connected with server : ', socket?.id);
    };

    const handleDisconnect = () => {
      console.info('Disconnected from server : ', socket?.id);
    };

    // Add connection event listeners
    socket.on(CONNECT, handleConnect);
    socket.on(DISCONNECT, handleDisconnect);

    // Initialize socket connection
    const initializeSocket = async () => {
      try {
        await reconnectSocket();
        console.info('App socket initialized');
      } catch (error) {
        console.error('Failed to initialize socket in App:', error);
      }
    };

    initializeSocket();

    return () => {
      socket.off(CONNECT, handleConnect);
      socket.off(DISCONNECT, handleDisconnect);
    };
  }, []);

  useEffect(() => {
    dispatch(loadContent());
  }, []);

  // Get dynamic routes based on features
  const dynamicRoutes = getDynamicRoutes(_routeWithElementList);

  // Combine all routes in the correct order
  const allRoutes = [
    ...publicRoutes,
    ...privateRoutes,
    ...dynamicRoutes,
    ...errorRoutes, // Error routes should be last
  ];

  const router = createBrowserRouter(allRoutes);

  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <RouterProvider router={router} />
        <StatusToast />
      </Suspense>
    </>
  );
};

export default App;
