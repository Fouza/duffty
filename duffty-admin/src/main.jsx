import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider, useDispatch } from 'react-redux';
import { RouterProvider } from 'react-router';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/cormorant-garamond/600.css';
import '@styles/global.scss';
import { store } from '@store/index.js';
import { loadMe } from '@store/authSlice.js';
import { SocketProvider } from '@context/SocketContext.jsx';
import { router } from './routes.jsx';

function Boot() {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(loadMe()); }, [dispatch]);
  return <SocketProvider><RouterProvider router={router} /></SocketProvider>;
}

createRoot(document.getElementById('root')).render(<StrictMode><Provider store={store}><Boot /></Provider></StrictMode>);
