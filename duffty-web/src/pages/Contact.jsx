import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { sendContact } from '@api/shop.js';
import Seo from '@components/Seo/Seo.jsx';
import Icon from '@components/Icon/Icon.jsx';

export default function Contact() {
  const { t, lang } = useI18n();
  const store = useSelector((s) => s.settings.data?.store) || {};
  const [f, setF] = useState({ name: '', email: '', subject: '', orderNumber: '', message: '', website: '' });
  const [state, setState] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => { e.preventDefault(); setState('sending'); try { await sendContact({ ...f, language: lang }); setState('sent'); } catch { setState('error'); } };
  return (
    <>
      <Seo title={t('contact.title')} />
      <div className="page-head bg-paper"><span className="eyebrow">DUFFTY PARFUMS</span><h1>{t('contact.title')}</h1><p className="text-muted-2 mt-3 mb-0">{t('contact.text')}</p></div>
      <div className="container-xl py-5" style={{ maxWidth: 1000 }}>
        <div className="row g-5">
          <div className="col-md-4">
            {store.email && <p><Icon name="mail" /> <a href={`mailto:${store.email}`}>{store.email}</a></p>}
            {store.phone && <p>☎ <a href={`tel:${store.phone}`}>{store.phone}</a></p>}
            {store.whatsapp && <p><Icon name="whatsapp" /> <a href={`https://wa.me/${store.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp</a></p>}
            {store.companyName && !store.companyName.startsWith('[') && <p className="fs-7 text-muted-2">{store.companyName}<br />{store.street}<br />{store.zip} {store.city}</p>}
          </div>
          <div className="col-md-8">
            {state === 'sent' ? <p className="bg-paper p-4"><Icon name="check" /> {t('contact.sent')}</p> : (
              <form onSubmit={submit} className="row g-3">
                <div className="col-md-6"><label className="form-label">{t('contact.name')} *</label><input className="form-control" required value={f.name} onChange={set('name')} /></div>
                <div className="col-md-6"><label className="form-label">{t('contact.email')} *</label><input type="email" className="form-control" required value={f.email} onChange={set('email')} /></div>
                <div className="col-md-6"><label className="form-label">{t('contact.subject')}</label><input className="form-control" value={f.subject} onChange={set('subject')} /></div>
                <div className="col-md-6"><label className="form-label">{t('contact.orderNumber')}</label><input className="form-control" value={f.orderNumber} onChange={set('orderNumber')} /></div>
                <div className="col-12"><label className="form-label">{t('contact.message')} *</label><textarea className="form-control" rows={6} required value={f.message} onChange={set('message')} /></div>
                <input type="text" name="website" value={f.website} onChange={set('website')} tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: -9999 }} aria-hidden="true" />
                {state === 'error' && <p className="text-danger">{t('common.error')}</p>}
                <div className="col-12"><button className="btn btn-dark" disabled={state === 'sending'}>{t('contact.send')}</button></div>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
