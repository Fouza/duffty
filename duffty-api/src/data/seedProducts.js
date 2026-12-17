// Demo catalogue. Replace with the real products in the back office.
const L = (de, en, fr) => ({ de, en, fr });
const n = (de, en, fr) => L(de, en ?? de, fr ?? de);

export const NOTES = {
  bergamot: n('Bergamotte', 'Bergamot', 'Bergamote'), pinkPepper: n('Rosa Pfeffer', 'Pink pepper', 'Poivre rose'), cardamom: n('Kardamom', 'Cardamom', 'Cardamome'),
  lemon: n('Zitrone', 'Lemon', 'Citron'), mandarin: n('Mandarine', 'Mandarin', 'Mandarine'), saffron: n('Safran', 'Saffron', 'Safran'),
  lavender: n('Lavendel', 'Lavender', 'Lavande'), jasmine: n('Jasmin', 'Jasmine', 'Jasmin'), rose: n('Rose', 'Rose', 'Rose'), iris: n('Iris'), tuberose: n('Tuberose', 'Tuberose', 'Tubéreuse'),
  orangeBlossom: n('Orangenblüte', 'Orange blossom', "Fleur d'oranger"), seaSalt: n('Meersalz', 'Sea salt', 'Sel marin'), sage: n('Salbei', 'Sage', 'Sauge'), geranium: n('Geranie', 'Geranium', 'Géranium'),
  oud: n('Oud'), sandalwood: n('Sandelholz', 'Sandalwood', 'Santal'), cedar: n('Zedernholz', 'Cedarwood', 'Cèdre'), vetiver: n('Vetiver', 'Vetiver', 'Vétiver'), amber: n('Amber', 'Amber', 'Ambre'),
  vanilla: n('Vanille', 'Vanilla', 'Vanille'), musk: n('Weißer Moschus', 'White musk', 'Musc blanc'), tonka: n('Tonkabohne', 'Tonka bean', 'Fève tonka'), leather: n('Leder', 'Leather', 'Cuir'),
  patchouli: n('Patchouli'), benzoin: n('Benzoe', 'Benzoin', 'Benjoin'), incense: n('Weihrauch', 'Incense', 'Encens'), ambroxan: n('Ambroxan'), praline: n('Praline', 'Praline', 'Praliné'),
};
const N = (...keys) => keys.map((k) => NOTES[k]);
const v = (sku, sizes) => sizes.map(([sizeMl, price, stock, compareAtPrice]) => ({ sku: `${sku}-${sizeMl}`, sizeMl, price, stock, compareAtPrice, isDefault: sizeMl === 50 }));

export default [
  {
    name: 'Intense', image: 'product-intense', gender: 'homme', collection: 'homme', families: ['woody', 'spicy'], seasons: ['autumn', 'winter'], occasions: ['evening', 'special'],
    badges: ['bestseller'], featured: true, salesCount: 128,
    shortDescription: L('Holzig, würzig und unvergesslich – ein Duft mit Charakter.', 'Woody, spicy and unforgettable – a scent with character.', 'Boisé, épicé et inoubliable – un parfum de caractère.'),
    description: L('<p><strong>DUFFTY Intense</strong> öffnet mit leuchtender Bergamotte und rosa Pfeffer, bevor ein Herz aus Kardamom und Salbei die Bühne für warmes Oud und Sandelholz bereitet.</p><p>Für Abende, an denen man in Erinnerung bleiben möchte.</p>',
      '<p><strong>DUFFTY Intense</strong> opens with radiant bergamot and pink pepper before a heart of cardamom and sage sets the stage for warm oud and sandalwood.</p><p>For evenings you want to be remembered.</p>',
      "<p><strong>DUFFTY Intense</strong> s'ouvre sur une bergamote lumineuse et du poivre rose, avant qu'un cœur de cardamome et de sauge ne laisse place à un oud chaud et au santal.</p><p>Pour les soirées dont on se souvient.</p>"),
    notes: { top: N('bergamot', 'pinkPepper'), heart: N('cardamom', 'sage'), base: N('oud', 'sandalwood', 'amber') },
    profile: { intensity: 5, sillage: 4, longevity: 5, freshWarm: 5, everydayStatement: 5 },
    variants: v('DF-INT', [[10, 19.9, 40], [50, 79.9, 34, 99.9], [100, 119.9, 18]]),
  },
  {
    name: 'Élégance', slug: 'elegance', image: 'product-elegance', gender: 'femme', collection: 'femme', families: ['floral', 'powdery'], seasons: ['spring', 'summer'], occasions: ['day', 'office'],
    badges: ['bestseller'], featured: true, salesCount: 96,
    shortDescription: L('Ein zarter Strauß aus Jasmin und Iris auf weichem Moschus.', 'A delicate bouquet of jasmine and iris on soft musk.', 'Un bouquet délicat de jasmin et d’iris sur un musc tout en douceur.'),
    description: L('<p><strong>DUFFTY Élégance</strong> ist eine Hommage an zeitlose Weiblichkeit: strahlende Mandarine, ein Herz aus Jasmin und Iris und eine pudrige Basis aus weißem Moschus.</p>',
      '<p><strong>DUFFTY Élégance</strong> is a tribute to timeless femininity: radiant mandarin, a heart of jasmine and iris and a powdery base of white musk.</p>',
      '<p><strong>DUFFTY Élégance</strong> est un hommage à la féminité intemporelle : mandarine éclatante, cœur de jasmin et d’iris, fond poudré de musc blanc.</p>'),
    notes: { top: N('mandarin', 'bergamot'), heart: N('jasmine', 'iris'), base: N('musk', 'sandalwood') },
    profile: { intensity: 3, sillage: 3, longevity: 4, freshWarm: 2, everydayStatement: 2 },
    variants: v('DF-ELE', [[10, 19.9, 30], [50, 79.9, 41], [100, 119.9, 22]]),
  },
  {
    name: 'Ambré', slug: 'ambre', image: 'product-ambre', gender: 'mixte', collection: 'mixte', families: ['oriental', 'gourmand'], seasons: ['autumn', 'winter'], occasions: ['evening'],
    badges: ['bestseller'], featured: true, salesCount: 74,
    shortDescription: L('Warmes Amber, Vanille und Safran – sinnlich und tief.', 'Warm amber, vanilla and saffron – sensual and deep.', 'Ambre chaud, vanille et safran – sensuel et profond.'),
    description: L('<p><strong>DUFFTY Ambré</strong> umhüllt dich mit goldenem Amber, Safran und Benzoe. Ein Unisex-Duft, der auf der Haut wie Kaschmir wirkt.</p>',
      '<p><strong>DUFFTY Ambré</strong> wraps you in golden amber, saffron and benzoin. A unisex scent that feels like cashmere on the skin.</p>',
      '<p><strong>DUFFTY Ambré</strong> vous enveloppe d’ambre doré, de safran et de benjoin. Un parfum mixte qui se pose sur la peau comme du cachemire.</p>'),
    notes: { top: N('saffron', 'cardamom'), heart: N('rose', 'benzoin'), base: N('amber', 'vanilla', 'tonka') },
    profile: { intensity: 4, sillage: 4, longevity: 5, freshWarm: 5, everydayStatement: 4 },
    variants: v('DF-AMB', [[50, 79.9, 27], [100, 119.9, 12]]),
  },
  {
    name: 'Noble', image: 'product-noble', gender: 'homme', collection: 'homme', families: ['aromatic', 'fresh'], seasons: ['spring', 'summer', 'autumn'], occasions: ['day', 'office'],
    badges: ['new'], featured: true, salesCount: 61,
    shortDescription: L('Lavendel und Vetiver – frisch, elegant, souverän.', 'Lavender and vetiver – fresh, elegant, confident.', 'Lavande et vétiver – frais, élégant, assuré.'),
    description: L('<p><strong>DUFFTY Noble</strong> verbindet provenzalischen Lavendel mit Geranie und einem trockenen Fond aus Vetiver und Zedernholz.</p>',
      '<p><strong>DUFFTY Noble</strong> combines Provençal lavender with geranium and a dry base of vetiver and cedarwood.</p>',
      '<p><strong>DUFFTY Noble</strong> associe la lavande de Provence au géranium sur un fond sec de vétiver et de cèdre.</p>'),
    notes: { top: N('lavender', 'lemon'), heart: N('geranium', 'sage'), base: N('vetiver', 'cedar', 'musk') },
    profile: { intensity: 3, sillage: 3, longevity: 4, freshWarm: 2, everydayStatement: 2 },
    variants: v('DF-NOB', [[10, 19.9, 25], [50, 79.9, 38], [100, 119.9, 4]]),
  },
  {
    name: 'Velours', image: 'product-elegance', gender: 'femme', collection: 'femme', families: ['powdery', 'gourmand'], seasons: ['autumn', 'winter'], occasions: ['evening', 'day'],
    badges: [], salesCount: 33,
    shortDescription: L('Samtige Iris, Praline und Vanille.', 'Velvety iris, praline and vanilla.', 'Iris velouté, praliné et vanille.'),
    description: L('<p><strong>DUFFTY Velours</strong> – samtig wie sein Name. Iris und Orangenblüte schmelzen in eine Basis aus Praline und Vanille.</p>', '<p><strong>DUFFTY Velours</strong> – as velvety as its name. Iris and orange blossom melt into a base of praline and vanilla.</p>', '<p><strong>DUFFTY Velours</strong> – velouté comme son nom. Iris et fleur d’oranger fondent sur un fond de praliné et de vanille.</p>'),
    notes: { top: N('pinkPepper', 'mandarin'), heart: N('iris', 'orangeBlossom'), base: N('praline', 'vanilla', 'musk') },
    profile: { intensity: 4, sillage: 3, longevity: 4, freshWarm: 4, everydayStatement: 3 },
    variants: v('DF-VEL', [[50, 74.9, 20], [100, 109.9, 9]]),
  },
  {
    name: 'Oud Royal', slug: 'oud-royal', image: 'product-ambre', gender: 'mixte', collection: 'mixte', families: ['woody', 'oriental'], seasons: ['winter'], occasions: ['special', 'evening'],
    badges: ['limited'], salesCount: 22,
    shortDescription: L('Rauchiges Oud, Weihrauch und Leder – majestätisch.', 'Smoky oud, incense and leather – majestic.', 'Oud fumé, encens et cuir – majestueux.'),
    description: L('<p><strong>DUFFTY Oud Royal</strong> ist unsere limitierte Edition: kostbares Oud, Weihrauch und Leder für einen Auftritt, der bleibt.</p>', '<p><strong>DUFFTY Oud Royal</strong> is our limited edition: precious oud, incense and leather for an entrance that lingers.</p>', '<p><strong>DUFFTY Oud Royal</strong> est notre édition limitée : oud précieux, encens et cuir pour une présence qui reste.</p>'),
    notes: { top: N('saffron', 'pinkPepper'), heart: N('rose', 'incense'), base: N('oud', 'leather', 'patchouli') },
    profile: { intensity: 5, sillage: 5, longevity: 5, freshWarm: 5, everydayStatement: 5 },
    variants: v('DF-OUD', [[50, 99.9, 14], [100, 149.9, 3]]),
  },
  {
    name: 'Aqua Nero', slug: 'aqua-nero', image: 'product-noble', gender: 'homme', collection: 'homme', families: ['aquatic', 'fresh', 'citrus'], seasons: ['summer', 'spring'], occasions: ['day'],
    badges: ['new'], salesCount: 18,
    shortDescription: L('Meersalz, Zitrone und Ambroxan – die Frische des Meeres.', 'Sea salt, lemon and ambroxan – the freshness of the sea.', 'Sel marin, citron et ambroxan – la fraîcheur de la mer.'),
    description: L('<p><strong>DUFFTY Aqua Nero</strong> fängt die Energie der Küste ein: spritzige Zitrone, Meersalz und eine mineralische Basis aus Ambroxan.</p>', '<p><strong>DUFFTY Aqua Nero</strong> captures the energy of the coast: zesty lemon, sea salt and a mineral base of ambroxan.</p>', '<p><strong>DUFFTY Aqua Nero</strong> capture l’énergie du littoral : citron pétillant, sel marin et fond minéral d’ambroxan.</p>'),
    notes: { top: N('lemon', 'bergamot'), heart: N('seaSalt', 'sage'), base: N('ambroxan', 'cedar') },
    profile: { intensity: 3, sillage: 3, longevity: 3, freshWarm: 1, everydayStatement: 1 },
    variants: v('DF-AQN', [[50, 69.9, 30, 79.9], [100, 99.9, 16]]),
  },
  {
    name: 'Rose Noire', slug: 'rose-noire', image: 'product-intense', gender: 'femme', collection: 'femme', families: ['floral', 'oriental'], seasons: ['autumn', 'winter', 'spring'], occasions: ['evening', 'special'],
    badges: [], salesCount: 27,
    shortDescription: L('Dunkle Rose, Patchouli und Amber.', 'Dark rose, patchouli and amber.', 'Rose sombre, patchouli et ambre.'),
    description: L('<p><strong>DUFFTY Rose Noire</strong> zeigt die geheimnisvolle Seite der Rose – umhüllt von Patchouli und Amber.</p>', '<p><strong>DUFFTY Rose Noire</strong> reveals the mysterious side of the rose – wrapped in patchouli and amber.</p>', '<p><strong>DUFFTY Rose Noire</strong> révèle la part mystérieuse de la rose – enveloppée de patchouli et d’ambre.</p>'),
    notes: { top: N('pinkPepper', 'mandarin'), heart: N('rose', 'tuberose'), base: N('patchouli', 'amber', 'musk') },
    profile: { intensity: 4, sillage: 4, longevity: 4, freshWarm: 4, everydayStatement: 4 },
    variants: v('DF-RSN', [[50, 79.9, 0], [100, 119.9, 7]]),
  },
];
