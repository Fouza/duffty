import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { RouterProvider } from 'react-router';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@styles/global.scss';
import { store } from '@store/index.js';
import { loadBootData } from '@store/settingsSlice.js';
import { loadMe } from '@store/authSlice.js';
import { router } from './routes.jsx';
import { initTracking } from '@helpers/tracking.js';

function Boot() {
  const dispatch = useDispatch();
  const marketing = useSelector((s) => s.settings.data?.marketing);
  useEffect(() => { dispatch(loadBootData()); dispatch(loadMe()); }, [dispatch]);
  useEffect(() => { if (marketing) initTracking(marketing); }, [marketing]);
  return <RouterProvider router={router} />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}><Boot /></Provider>
  </StrictMode>,
);
