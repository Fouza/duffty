// Demo homepage content, FAQ and legal page templates (texts in [brackets] must be completed before launch)
const L = (de, en, fr) => ({ de, en, fr });

export const settingsContent = (img) => ({
  store: {
    name: 'Duffty Parfums', email: 'info@duffty.de', phone: '', whatsapp: '', orderNotificationEmail: '',
    companyName: '[Firmenname]', street: '[Straße Nr.]', zip: '[PLZ]', city: '[Stadt]', country: 'Deutschland',
    managingDirector: '[Geschäftsführer]', registerCourt: '', registerNumber: '', vatId: '[USt-IdNr.]',
  },
  announcements: [
    L('Kostenloser Versand ab 49 € (DE & EU)', 'Free shipping from €49 (DE & EU)', 'Livraison gratuite dès 49 € (Allemagne & Europe)'),
    L('30 Tage Rückgaberecht', '30-day returns', 'Retours sous 30 jours'),
    L('Sichere Zahlung', 'Secure payment', 'Paiement sécurisé'),
  ],
  hero: [
    { image: img['hero-bottle'], eyebrow: L('DUFFTY PARFUMS', 'DUFFTY PARFUMS', 'DUFFTY PARFUMS'), title: L('The Art<br>of Scent.', 'The Art<br>of Scent.', "L'Art<br>du Parfum."), subtitle: L('Discover your signature', 'Discover your signature', 'Découvrez votre signature olfactive'), ctaLabel: L('Jetzt entdecken', 'Discover now', 'Découvrir la collection'), ctaLink: '/shop' },
    { image: img.universe, eyebrow: L('NEU', 'NEW', 'NOUVEAU'), title: L('Noble.<br>Frisch & souverän.', 'Noble.<br>Fresh & confident.', 'Noble.<br>Frais & assuré.'), subtitle: L('Lavendel · Vetiver · Zeder', 'Lavender · Vetiver · Cedar', 'Lavande · Vétiver · Cèdre'), ctaLabel: L('Noble entdecken', 'Discover Noble', 'Découvrir Noble'), ctaLink: '/p/noble' },
    { image: img['product-ambre'], eyebrow: L('LIMITIERT', 'LIMITED', 'ÉDITION LIMITÉE'), title: L('Oud Royal.', 'Oud Royal.', 'Oud Royal.'), subtitle: L('Majestätisch. Unvergesslich.', 'Majestic. Unforgettable.', 'Majestueux. Inoubliable.'), ctaLabel: L('Zur Edition', 'Shop the edition', "Voir l'édition"), ctaLink: '/p/oud-royal' },
  ],
  benefits: [
    { icon: 'bottle', title: L('Hochwertige Düfte', 'Exceptional scents', "Parfums d'exception"), text: L('Langanhaltend & intensiv', 'Long-lasting & intense', 'Intenses et longue tenue') },
    { icon: 'leaf', title: L('Premium Qualität', 'Premium quality', 'Qualité premium'), text: L('Sorgfältig ausgewählte Inhaltsstoffe', 'Carefully selected ingredients', 'Ingrédients soigneusement sélectionnés') },
    { icon: 'truck', title: L('Schneller Versand', 'Fast shipping', 'Livraison rapide'), text: L('In Deutschland & Europa', 'Germany & Europe', "En Allemagne et dans toute l'Europe") },
    { icon: 'shield', title: L('Sicher einkaufen', 'Shop securely', 'Achat en toute sécurité'), text: L('Mit verschlüsselter Zahlung', 'Encrypted payment', 'Paiement 100 % sécurisé') },
  ],
  values: [
    { icon: 'leaf', title: L('Hochwertige Zutaten', 'Quality ingredients', 'Ingrédients de qualité'), text: L('Strenge Auswahl', 'Rigorous selection', 'Sélection rigoureuse') },
    { icon: 'bottle', title: L('Savoir-faire', 'Savoir-faire', 'Savoir-faire'), text: L('Parfümeurs-Expertise', 'Perfumery expertise', 'Une expertise parfumée') },
    { icon: 'diamond', title: L('Zeitlose Eleganz', 'Timeless elegance', 'Élégance intemporelle'), text: L('Einzigartige Kreationen', 'Unique creations', 'Des créations uniques') },
    { icon: 'recycle', title: L('Verantwortung', 'Responsibility', 'Engagement responsable'), text: L('Ein nachhaltiger Ansatz', 'A sustainable approach', 'Une démarche durable') },
  ],
  universe: {
    image: img.universe, eyebrow: L('DUFFTY PARFUMS', 'DUFFTY PARFUMS', 'DUFFTY PARFUMS'), title: L('Unser Universum', 'Our universe', 'Notre univers'),
    text: L('Duffty Parfums verkörpert zeitlose Eleganz und die Kunst der Parfümerie. Einzigartige Düfte, kreiert mit hochwertigen Zutaten, um jede Persönlichkeit zu unterstreichen.',
      'Duffty Parfums embodies timeless elegance and the art of perfumery. Unique fragrances, created with high-quality ingredients to enhance every personality.',
      "Duffty Parfums incarne l'élégance intemporelle et l'art de la parfumerie. Des fragrances uniques, conçues avec des ingrédients de haute qualité, pour sublimer chaque personnalité."),
    ctaLabel: L('Mehr erfahren', 'Learn more', 'En savoir plus'), ctaLink: '/page/ueber-uns',
  },
  newsletter: {
    title: L('Werde Teil der DUFFTY-Welt', 'Join the DUFFTY universe', "Rejoignez l'univers DUFFTY"),
    text: L('Melde dich für unseren Newsletter an und erhalte Neuheiten, exklusive Angebote und Duft-Tipps.', 'Subscribe to our newsletter and receive new arrivals, exclusive offers and fragrance tips.', 'Inscrivez-vous à notre newsletter et recevez nos nouveautés, offres exclusives et conseils parfumés.'),
    image: img.flower, popupEnabled: true, popupDelaySeconds: 15, welcomeCouponCode: 'WILLKOMMEN10',
    welcomeOffer: L('10 % auf deine erste Bestellung', '10% off your first order', '-10 % sur votre première commande'),
  },
  faq: [
    { question: L('Wie lange hält der Duft?', 'How long does the scent last?', 'Combien de temps tient le parfum ?'), answer: L('Unsere Eaux de Parfum enthalten 18–22 % Parfümöl und halten je nach Haut 8–12 Stunden.', 'Our eaux de parfum contain 18–22% perfume oil and last 8–12 hours depending on your skin.', 'Nos eaux de parfum contiennent 18 à 22 % d’huile parfumée et tiennent 8 à 12 heures selon la peau.') },
    { question: L('Wie schnell wird geliefert?', 'How fast is delivery?', 'Quels sont les délais de livraison ?'), answer: L('Bestellungen bis 14 Uhr verlassen unser Lager am selben Werktag. Lieferung in Deutschland in 1–3 Werktagen, EU 3–6 Werktage.', 'Orders placed before 2 pm leave our warehouse the same working day. Delivery in Germany takes 1–3 working days, EU 3–6.', 'Les commandes passées avant 14 h partent le jour même. Livraison en Allemagne en 1 à 3 jours ouvrés, UE 3 à 6.') },
    { question: L('Kann ich meine Bestellung zurückgeben?', 'Can I return my order?', 'Puis-je retourner ma commande ?'), answer: L('Ja, du hast 30 Tage Rückgaberecht für ungeöffnete Produkte.', 'Yes, you have 30 days to return unopened products.', 'Oui, vous disposez de 30 jours pour retourner les produits non ouverts.') },
    { question: L('Welche Zahlungsarten gibt es?', 'Which payment methods do you accept?', 'Quels moyens de paiement acceptez-vous ?'), answer: L('Kreditkarte, PayPal, Klarna, Apple Pay, Google Pay, SEPA-Lastschrift und Vorkasse per Überweisung.', 'Credit card, PayPal, Klarna, Apple Pay, Google Pay, SEPA direct debit and bank transfer.', 'Carte bancaire, PayPal, Klarna, Apple Pay, Google Pay, prélèvement SEPA et virement bancaire.') },
    { question: L('Sind eure Parfums vegan?', 'Are your perfumes vegan?', 'Vos parfums sont-ils vegan ?'), answer: L('Ja, alle DUFFTY-Düfte sind vegan und tierversuchsfrei.', 'Yes, all DUFFTY fragrances are vegan and cruelty-free.', 'Oui, tous les parfums DUFFTY sont vegan et non testés sur les animaux.') },
  ],
  seo: {
    defaultTitle: L('DUFFTY Parfums – Luxus-Düfte online kaufen', 'DUFFTY Parfums – Luxury fragrances online', 'DUFFTY Parfums – Parfums de luxe en ligne'),
    defaultDescription: L('Entdecke die exklusiven Eaux de Parfum von DUFFTY: langanhaltend, intensiv und elegant. Kostenloser Versand ab 49 € in DE & EU.', 'Discover DUFFTY’s exclusive eaux de parfum: long-lasting, intense and elegant. Free shipping from €49 in Germany & EU.', 'Découvrez les eaux de parfum exclusives DUFFTY : intenses, élégantes et longue tenue. Livraison offerte dès 49 € en Allemagne et UE.'),
    ogImage: img['hero-bottle'],
  },
  social: { instagram: 'https://instagram.com/', facebook: 'https://facebook.com/', tiktok: 'https://tiktok.com/', youtube: '', pinterest: '', x: '' },
  payments: { stripeEnabled: true, bankTransferEnabled: true, bankDetails: { accountHolder: '[Kontoinhaber]', iban: 'DE00 0000 0000 0000 0000 00', bic: '[BIC]', bankName: '[Bank]' } },
});

const legal = (title, body) => ({ title, content: body });
const todo = '<p><em>[Vorlage – bitte vor dem Livegang mit einem Rechtstext-Dienst (z. B. IT-Recht Kanzlei, Händlerbund, eRecht24) oder Anwalt vervollständigen.]</em></p>';

export const pages = [
  { slug: 'ueber-uns', showInFooter: 'brand', sortOrder: 1, ...legal(L('Über uns', 'About us', 'À propos'), L(
    '<h2>Die Kunst des Duftes</h2><p>DUFFTY Parfums wurde aus einer Leidenschaft geboren: Düfte zu kreieren, die Persönlichkeit ausdrücken. Jede Kreation verbindet ausgewählte Rohstoffe mit dem Savoir-faire erfahrener Parfümeure.</p><p>Unsere Eaux de Parfum sind intensiv, langanhaltend und vegan – entwickelt für Menschen, die mit ihrem Duft in Erinnerung bleiben möchten.</p>',
    '<h2>The art of scent</h2><p>DUFFTY Parfums was born from a passion: creating fragrances that express personality. Every creation combines selected raw materials with the savoir-faire of experienced perfumers.</p><p>Our eaux de parfum are intense, long-lasting and vegan – made for people who want to be remembered by their scent.</p>',
    "<h2>L'art du parfum</h2><p>DUFFTY Parfums est né d'une passion : créer des parfums qui expriment une personnalité. Chaque création associe des matières premières sélectionnées au savoir-faire de parfumeurs expérimentés.</p><p>Nos eaux de parfum sont intenses, tenaces et vegan – pour celles et ceux qui veulent qu'on se souvienne de leur sillage.</p>")) },
  { slug: 'versand', showInFooter: 'help', sortOrder: 2, ...legal(L('Versand & Lieferung', 'Shipping & delivery', 'Livraison'), L(
    '<h2>Versandkosten</h2><ul><li>Deutschland: 4,90 € – kostenlos ab 49 €</li><li>EU: 9,90 € – kostenlos ab 49 €</li><li>Schweiz: 14,90 € – kostenlos ab 99 €</li></ul><h2>Lieferzeit</h2><p>Deutschland 1–3 Werktage, EU 3–6 Werktage. Versand mit DHL inkl. Sendungsverfolgung.</p>',
    '<h2>Shipping costs</h2><ul><li>Germany: €4.90 – free from €49</li><li>EU: €9.90 – free from €49</li><li>Switzerland: €14.90 – free from €99</li></ul><h2>Delivery time</h2><p>Germany 1–3 working days, EU 3–6 working days. Shipped with DHL including tracking.</p>',
    '<h2>Frais de livraison</h2><ul><li>Allemagne : 4,90 € – offerte dès 49 €</li><li>UE : 9,90 € – offerte dès 49 €</li><li>Suisse : 14,90 € – offerte dès 99 €</li></ul><h2>Délais</h2><p>Allemagne 1 à 3 jours ouvrés, UE 3 à 6 jours ouvrés. Expédition DHL avec suivi.</p>')) },
  { slug: 'faq', showInFooter: 'help', sortOrder: 3, ...legal(L('Häufige Fragen', 'FAQ', 'Questions fréquentes'), L('<p>Die Antworten auf die häufigsten Fragen findest du unten.</p>', '<p>Find the answers to the most common questions below.</p>', '<p>Retrouvez ci-dessous les réponses aux questions les plus fréquentes.</p>')) },
  { slug: 'impressum', showInFooter: 'legal', sortOrder: 10, ...legal(L('Impressum', 'Legal notice', 'Mentions légales'), L(
    `${todo}<h2>Angaben gemäß § 5 DDG</h2><p>[Firmenname]<br>[Straße Nr.]<br>[PLZ Stadt]<br>Deutschland</p><p>Vertreten durch: [Geschäftsführer]</p><h2>Kontakt</h2><p>E-Mail: info@duffty.de<br>Telefon: [Telefon]</p><h2>Registereintrag</h2><p>Registergericht: [Amtsgericht]<br>Registernummer: [HRB]</p><h2>Umsatzsteuer-ID</h2><p>[USt-IdNr.]</p><h2>EU-Streitschlichtung</h2><p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>`,
    `${todo}<p>See the German version (Impressum) for the legally binding information.</p>`, `${todo}<p>Voir la version allemande (Impressum) pour les informations juridiquement contraignantes.</p>`)) },
  { slug: 'datenschutz', showInFooter: 'legal', sortOrder: 11, ...legal(L('Datenschutzerklärung', 'Privacy policy', 'Politique de confidentialité'), L(
    `${todo}<h2>1. Verantwortlicher</h2><p>[Firmenname, Anschrift, E-Mail]</p><h2>2. Hosting</h2><p>Shop: Vercel Inc. (USA, EU-Standardvertragsklauseln). Server & Datenbank: Render Services Inc., MongoDB Atlas (Region EU).</p><h2>3. Bestellungen & Zahlung</h2><p>Zur Abwicklung von Bestellungen verarbeiten wir Name, Anschrift, E-Mail und Bestelldaten (Art. 6 Abs. 1 lit. b DSGVO). Zahlungen werden über Stripe Payments Europe Ltd. abgewickelt.</p><h2>4. Cookies & Tracking</h2><p>Analyse- und Marketing-Dienste (Google Analytics, Meta Pixel, TikTok Pixel u. a.) werden nur nach deiner Einwilligung über unser Cookie-Banner geladen (Art. 6 Abs. 1 lit. a DSGVO). Du kannst die Einwilligung jederzeit über „Cookie-Einstellungen“ im Footer widerrufen.</p><h2>5. Newsletter</h2><p>Double-Opt-in-Verfahren; Abmeldung jederzeit möglich.</p><h2>6. Deine Rechte</h2><p>Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch, Beschwerde bei einer Aufsichtsbehörde.</p>`,
    `${todo}<p>See the German version for the full privacy policy.</p>`, `${todo}<p>Voir la version allemande pour la politique complète.</p>`)) },
  { slug: 'agb', showInFooter: 'legal', sortOrder: 12, ...legal(L('AGB', 'Terms & conditions', 'CGV'), L(
    `${todo}<h2>§ 1 Geltungsbereich</h2><p>Diese AGB gelten für alle Bestellungen über den Online-Shop von [Firmenname].</p><h2>§ 2 Vertragsschluss</h2><p>Mit Klick auf „Zahlungspflichtig bestellen“ gibst du ein verbindliches Angebot ab. Der Vertrag kommt mit unserer Bestellbestätigung zustande.</p><h2>§ 3 Preise & Versand</h2><p>Alle Preise inkl. gesetzlicher MwSt., zzgl. Versandkosten.</p><h2>§ 4 Zahlung</h2><p>Kreditkarte, PayPal, Klarna, Apple Pay, Google Pay, SEPA, Vorkasse.</p><h2>§ 5 Eigentumsvorbehalt</h2><p>Die Ware bleibt bis zur vollständigen Bezahlung unser Eigentum.</p>`,
    `${todo}<p>See the German version (AGB).</p>`, `${todo}<p>Voir la version allemande (AGB).</p>`)) },
  { slug: 'widerruf', showInFooter: 'legal', sortOrder: 13, ...legal(L('Widerrufsbelehrung', 'Right of withdrawal', 'Droit de rétractation'), L(
    `${todo}<h2>Widerrufsrecht</h2><p>Du hast das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag, an dem du die Waren in Besitz genommen hast.</p><p>Um dein Widerrufsrecht auszuüben, musst du uns ([Firmenname, Anschrift, E-Mail]) mittels einer eindeutigen Erklärung informieren.</p><h2>Ausschluss</h2><p>Das Widerrufsrecht erlischt bei versiegelten Waren, die aus Gründen des Gesundheitsschutzes oder der Hygiene nicht zur Rückgabe geeignet sind, wenn ihre Versiegelung nach der Lieferung entfernt wurde.</p><h2>Muster-Widerrufsformular</h2><p>[Formular einfügen]</p>`,
    `${todo}<p>See the German version (Widerrufsbelehrung).</p>`, `${todo}<p>Voir la version allemande (Widerrufsbelehrung).</p>`)) },
];
