// "/" → /de, /en or /fr depending on the saved choice, the visitor's country or the browser
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { detectLanguage } from '@i18n/detectLanguage.js';

export default function LanguageRedirect() {
  const navigate = useNavigate();
  const { search } = useLocation();
  useEffect(() => { detectLanguage().then((l) => navigate(`/${l}${search}`, { replace: true })); }, [navigate, search]);
  return <div style={{ minHeight: '100vh', background: '#0b0b0b' }} />;
}
