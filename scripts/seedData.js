/**
 * Contenu initial repris à l'identique du site actuel (index.html du dépôt Rassoul-BTP),
 * complété des traductions anglaises. Importé UNIQUEMENT dans les collections vides :
 * aucune donnée existante n'est jamais écrasée ni supprimée.
 */
import {
  Settings, Service, Formation, Category, Realisation, Partner,
} from '../src/models/index.js';

const t = (fr, en) => ({ fr, en });
const img = (url, altFr, altEn) => ({ url, publicId: '', resourceType: 'image', alt: t(altFr, altEn) });
const u = (id) => `https://images.unsplash.com/photo-${id}?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80`;

/* ─── Paramètres du site ────────────────────────────────── */
export const settingsSeed = {
  key: 'main',
  migrations: ['years-token-v1', 'payment-methods-v1'],
  company: {
    name: 'RASSOUL BTP Services',
    yearsExperience: 5,
    shortName: 'RASSOUL BTP',
    slogan: t('La lumière dans la construction', 'The light in construction'),
    logo: { url: '/brand/logo-rassoul-btp.png', publicId: '', resourceType: 'image', alt: t('Logo RASSOUL BTP Services', 'RASSOUL BTP Services logo') },
    rc: 'SN DKR 2022 B 40967',
    ninea: '009871543',
    address: t('Liberté 6 Extension – Dakar (Sénégal)', 'Liberté 6 Extension – Dakar (Senegal)'),
    city: 'Dakar',
    country: t('Sénégal', 'Senegal'),
    phone: '+221 77 439 74 27',
    whatsapp: '221774397427',
    emailPublic: 'contact@rassoul-btp-services.com',
    emailInbox: 'rassoulbtpservice@gmail.com',
    hours: t('Lun - Ven : 8h00 - 17h00\nSamedi : 9h00 - 13h00', 'Mon - Fri: 8:00 am - 5:00 pm\nSaturday: 9:00 am - 1:00 pm'),
    socials: {
      facebook: 'https://www.facebook.com/Papeseck1231/Rassoul-BTP',
      linkedin: 'https://www.linkedin.com/in/mamadou-seck-30598518a',
    },
  },
  hero: {
    eyebrow: t('RASSOUL BTP Services', 'RASSOUL BTP Services'),
    title: t('RASSOUL BTP Services', 'RASSOUL BTP Services'),
    subtitle: t('La lumière dans la construction', 'The light in construction'),
    text: t(
      "Fort de {annees} ans d'expertise dans le domaine de la construction, nous sommes spécialistes en rénovation, béton armé et formation aux logiciels de conception architecturale pour former la prochaine génération de professionnels du BTP.",
      'With {annees} years of expertise in construction, we specialise in renovation, reinforced concrete and training in architectural design software to prepare the next generation of building and public works professionals.'
    ),
    videoPortrait: { url: '/videos/hero-portrait.mp4', publicId: '', resourceType: 'video' },
    videoLandscape: { url: '/videos/hero-landscape.mp4', publicId: '', resourceType: 'video' },
    poster: { url: '/videos/hero-poster.jpg', publicId: '', resourceType: 'image' },
    overlayOpacity: 0.55,
    ctaPrimary: { label: t('Demander un devis', 'Request a quote'), link: '/contact?type=devis' },
    ctaSecondary: { label: t('Découvrir nos formations', 'Discover our training courses'), link: '/formations' },
  },
  about: {
    heading: {
      title: t('À propos de nous', 'About us'),
      subtitle: t('Découvrez notre entreprise et notre passion pour la construction', 'Discover our company and our passion for construction'),
    },
    title: t('Notre expertise au service de vos projets', 'Our expertise at the service of your projects'),
    body: t(
      "RASSOUL BTP est une entreprise spécialisée dans le domaine du Bâtiment et des Travaux Publics avec {annees} ans d'expérience dans le secteur. Avec une expertise solide et une équipe de professionnels qualifiés, nous réalisons des projets de construction, de rénovation, de béton armé et d'aménagement de haute qualité.",
      'RASSOUL BTP is a company specialising in building and public works, with {annees} years of experience in the sector. With solid expertise and a team of qualified professionals, we deliver high-quality construction, renovation, reinforced concrete and development projects.'
    ),
    sloganText: t(
      'Notre slogan « La lumière dans la construction » reflète notre engagement à éclairer chaque projet avec innovation, précision et expertise. Nous croyons en la puissance de la lumière pour révéler la beauté et la fonctionnalité des espaces que nous créons.',
      'Our slogan, “The light in construction”, reflects our commitment to bringing innovation, precision and expertise to every project. We believe in the power of light to reveal the beauty and functionality of the spaces we create.'
    ),
    extra: t(
      'En plus de nos services de construction, nous proposons des formations spécialisées aux logiciels de conception architecturale pour former la prochaine génération de professionnels du BTP.',
      'In addition to our construction services, we offer specialised training in architectural design software to prepare the next generation of building and public works professionals.'
    ),
    images: [
      img(u('1581291518857-4e27b48ff24e'), 'Session de formation AutoCAD', 'AutoCAD training session'),
      img(u('1503387762-592deb58ef4e'), 'Conception architecturale', 'Architectural design'),
      img(u('1503387837-b154d5074bd2'), 'Projet architectural', 'Architectural project'),
      img(u('1581094794329-c8112a89af12'), 'Modélisation 3D architecturale', 'Architectural 3D modelling'),
    ],
  },
  stats: [
    { value: 1500, suffix: '', label: t('Projets réalisés', 'Completed projects'), icon: 'building' },
    { value: 570, suffix: '', label: t('Clients satisfaits', 'Satisfied clients'), icon: 'users' },
    { kind: 'years', value: 5, suffix: '', label: t("Années d'expérience", 'Years of experience'), icon: 'award' },
  ],
  sections: {
    services: {
      title: t('Nos Services', 'Our Services'),
      subtitle: t('Des solutions complètes pour tous vos projets de construction', 'Complete solutions for all your construction projects'),
    },
    formations: {
      title: t('Nos Formations', 'Our Training Courses'),
      subtitle: t('Formez-vous aux logiciels de conception avec nos experts', 'Learn design software with our experts'),
    },
    realisations: {
      title: t('Nos Réalisations', 'Our Projects'),
      subtitle: t('Découvrez quelques-uns de nos projets récents', 'Discover some of our recent projects'),
    },
    partners: {
      title: t('Nos Partenaires', 'Our Partners'),
      subtitle: t('Nous collaborons avec les meilleurs acteurs du secteur', 'We work with the leading players in the sector'),
    },
    contact: {
      title: t('Contactez-nous', 'Contact us'),
      subtitle: t("N'hésitez pas à nous contacter pour tout renseignement ou devis", 'Feel free to contact us for any information or quote'),
    },
    invoice: {
      title: t('Générateur de Facture', 'Invoice Generator'),
      subtitle: t('Créez vos factures professionnelles en quelques clics', 'Create your professional invoices in a few clicks'),
    },
  },
  footer: {
    about: t(
      'Spécialiste en construction depuis {annees} ans, rénovation, béton armé et formation aux logiciels de conception architecturale. Nous transformons vos idées en réalités durables et innovantes.',
      'A construction specialist for {annees} years — renovation, reinforced concrete and training in architectural design software. We turn your ideas into lasting, innovative realities.'
    ),
    copyright: t('Tous droits réservés.', 'All rights reserved.'),
  },
  invoice: {
    prefix: 'FACT',
    tvaRate: 18,
    currency: 'FCFA',
    defaultDueDays: 30,
    paymentTerms: t('30 jours net à réception de facture.', '30 days net from receipt of invoice.'),
    paymentMethods: [
      { label: 'Wave', details: '', active: true },
      { label: 'Orange Money', details: '', active: true },
      { label: 'Mobile Money', details: '+221 77 439 74 27', active: true },
      { label: 'Carte bancaire', details: '', active: true },
      { label: 'Virement bancaire', details: '', active: false },
    ],
    bankDetails: '',
    mobileMoney: '',
    thanks: t('Merci pour votre confiance !', 'Thank you for your trust!'),
    legalMentions: t('', ''),
    showLogo: true,
    accentColor: '#E8701A',
  },
  formationsPage: {
    signupIntro: t(
      'Remplissez le formulaire ci-dessous : votre demande sera envoyée à notre équipe qui vous recontactera pour les modalités.',
      'Fill in the form below: your request will be sent to our team, who will contact you about the arrangements.'
    ),
    emailSubject: t('Inscription formation', 'Training registration'),
  },
  seo: {
    title: t('RASSOUL BTP Services - La lumière dans la construction', 'RASSOUL BTP Services - The light in construction'),
    description: t(
      'RASSOUL BTP Services, entreprise de BTP à Dakar : construction neuve, rénovation, béton armé, travaux publics, lotissements et formations aux logiciels AutoCAD, ArchiCAD, Revit, Lumion.',
      'RASSOUL BTP Services, a construction company in Dakar: new builds, renovation, reinforced concrete, public works, land development and training in AutoCAD, ArchiCAD, Revit and Lumion.'
    ),
    keywords: t(
      'BTP Dakar, construction Sénégal, rénovation, béton armé, travaux publics, lotissement, vente de terrains, formation AutoCAD, formation ArchiCAD, formation Revit',
      'construction Dakar, building Senegal, renovation, reinforced concrete, public works, land development, AutoCAD training, ArchiCAD training, Revit training'
    ),
    ogImage: { url: '/brand/og-image.jpg', publicId: '', resourceType: 'image' },
  },
};

/* ─── Services ──────────────────────────────────────────── */
export const servicesSeed = [
  ['construction-neuve', 'hard-hat', t('Construction Neuve', 'New Construction'),
    t('Conception et réalisation de bâtiments résidentiels, commerciaux et industriels selon les normes en vigueur et les attentes de nos clients.',
      'Design and construction of residential, commercial and industrial buildings in line with current standards and our clients’ expectations.')],
  ['renovation-rehabilitation', 'home', t('Rénovation & Réhabilitation', 'Renovation & Rehabilitation'),
    t('Transformation et modernisation de bâtiments existants pour améliorer leur fonctionnalité, leur esthétique et leur performance énergétique.',
      'Transformation and modernisation of existing buildings to improve their functionality, appearance and energy performance.')],
  ['travaux-publics', 'truck-pickup', t('Travaux Publics', 'Public Works'),
    t("Réalisation d'infrastructures urbaines et rurales : voiries, réseaux, aménagements extérieurs et ouvrages d'art.",
      'Construction of urban and rural infrastructure: roads, utility networks, outdoor developments and engineering structures.')],
  ['conception-architecturale', 'pencil-ruler', t('Conception Architecturale', 'Architectural Design'),
    t("Études architecturales, plans d'exécution, modélisation 3D et rendus photoréalistes pour visualiser vos projets avant réalisation.",
      'Architectural studies, construction drawings, 3D modelling and photorealistic renderings to visualise your projects before they are built.')],
  ['beton-arme', 'layer-group', t('Béton Armé', 'Reinforced Concrete'),
    t("Calcul, conception et réalisation d'ouvrages en béton armé : dalles, poutres, poteaux, fondations et structures complexes selon les normes techniques.",
      'Calculation, design and construction of reinforced concrete works: slabs, beams, columns, foundations and complex structures to technical standards.')],
  ['plomberie', 'wrench', t('Plomberie', 'Plumbing'),
    t('Installation, réparation et maintenance des systèmes de plomberie pour bâtiments résidentiels, commerciaux et industriels.',
      'Installation, repair and maintenance of plumbing systems for residential, commercial and industrial buildings.')],
  ['electricite', 'bolt', t('Électricité', 'Electrical Work'),
    t('Installation électrique complète, mise aux normes, dépannage et maintenance des systèmes électriques pour tous types de bâtiments.',
      'Complete electrical installation, compliance upgrades, troubleshooting and maintenance of electrical systems for all types of buildings.')],
  ['location-de-materiels', 'tools', t('Location de matériels', 'Equipment Rental'),
    t("Location d'équipements et matériels de construction : grues, bulldozers, excavatrices, bétonnières, échafaudages et plus encore.",
      'Rental of construction equipment and machinery: cranes, bulldozers, excavators, concrete mixers, scaffolding and more.')],
  ['vente-de-materiaux', 'pallet', t('Vente de matériaux', 'Building Materials Sales'),
    t('Vente de matériaux de construction de qualité : ciment, acier, bois, carrelage, peinture, sanitaires et tous produits pour le BTP.',
      'Sale of quality building materials: cement, steel, timber, tiles, paint, sanitary ware and all products for construction.')],
  ['routes-et-voiries', 'road', t('Routes et Voiries', 'Roads & Highways'),
    t("Construction et réhabilitation de routes, chaussées, trottoirs, réseaux d'assainissement et éclairage public.",
      'Construction and rehabilitation of roads, carriageways, pavements, sanitation networks and street lighting.')],
  ['lotissements', 'map-marked-alt', t('Lotissements', 'Land Development'),
    t("Aménagement de lotissements, viabilisation des terrains, création de voies d'accès et installations des réseaux.",
      'Development of housing estates, land servicing, creation of access roads and installation of utility networks.')],
  ['vente-de-terrains', 'warehouse', t('Vente de Terrains', 'Land Sales'),
    t('Vente de terrains viabilisés pour construction résidentielle, commerciale ou industrielle dans les meilleures zones.',
      'Sale of serviced plots for residential, commercial or industrial construction in the best locations.')],
].map(([slug, icon, title, summary], order) => ({ slug, icon, title, summary, description: summary, order, active: true }));

/* ─── Formations ────────────────────────────────────────── */
const p = (...pairs) => pairs.map(([fr, en]) => t(fr, en));

export const formationsSeed = [
  {
    slug: 'pack-complet-professionnel',
    isPack: true,
    badge: t('PACK COMPLET', 'COMPLETE PACK'),
    title: t('Pack Complet Professionnel', 'Complete Professional Pack'),
    software: 'AutoCAD · ArchiCAD · Revit · Lumion',
    price: 45000,
    priceLabel: t('45.000F', '45,000 F'),
    priceNote: t('Accès immédiat après paiement', 'Immediate access after payment'),
    highlights: p(['Accès automatique au contenu', 'Automatic access to content']),
    program: p(
      ['AutoCAD Professionnel - Tutoriels vidéos complets', 'Professional AutoCAD - Complete video tutorials'],
      ["ArchiCAD Avancé - Modules d'apprentissage", 'Advanced ArchiCAD - Learning modules'],
      ['Revit Architecture - Cours en vidéo HD', 'Revit Architecture - HD video lessons'],
      ['Lumion Pro - Techniques de rendu réaliste', 'Lumion Pro - Realistic rendering techniques'],
      ['Documents PDF téléchargeables', 'Downloadable PDF documents'],
      ["Fichiers d'exercices pratiques", 'Practical exercise files'],
      ['Accès à vie au contenu', 'Lifetime access to content'],
      ['Mises à jour gratuites', 'Free updates'],
    ),
  },
  {
    slug: 'formation-autocad',
    title: t('Formation AutoCAD', 'AutoCAD Training'),
    software: 'AutoCAD',
    price: 50000,
    monthly: 25000,
    priceLabel: t('50.000F pour 2 mois', '50,000 F for 2 months'),
    priceNote: t('Mensualité : 25.000F', 'Monthly instalment: 25,000 F'),
    duration: t('1 mois', '1 month'),
    program: p(
      ['Paramétrage des unités, des calques', 'Setting up units and layers'],
      ['Conception 2D', '2D design'],
      ['Lecture des plans', 'Reading plans'],
      ['Dessin 2D', '2D drawing'],
      ['Création des hachures', 'Creating hatches'],
      ['Impression des plans, coupes et façades', 'Printing plans, sections and elevations'],
      ['Création de page de garde', 'Creating a title page'],
      ['Installation du logiciel AutoCAD 2024 gratuite', 'Free installation of AutoCAD 2024'],
    ),
  },
  {
    slug: 'formation-archicad',
    title: t('Formation ArchiCAD', 'ArchiCAD Training'),
    software: 'ArchiCAD',
    price: 50000,
    monthly: 25000,
    priceLabel: t('50.000F pour 2 mois', '50,000 F for 2 months'),
    priceNote: t('Mensualité : 25.000F', 'Monthly instalment: 25,000 F'),
    duration: t('1 mois', '1 month'),
    program: p(
      ['Paramétrage des étages, des unités de travail, de cotations, des murs, portes, fenêtres', 'Setting up storeys, working units, dimensions, walls, doors and windows'],
      ['Conception 2D', '2D design'],
      ['Lecture des plans', 'Reading plans'],
      ['Dessin 2D', '2D drawing'],
      ['Modélisation 3D', '3D modelling'],
      ['Impression des plans, coupes et façades', 'Printing plans, sections and elevations'],
      ['Création de page de garde', 'Creating a title page'],
      ['Installation ArchiCAD 28 gratuite', 'Free installation of ArchiCAD 28'],
    ),
  },
  {
    slug: 'formation-revit-architecture',
    title: t('Formation REVIT Architecture', 'REVIT Architecture Training'),
    software: 'Revit',
    price: 70000,
    priceLabel: t('70.000F', '70,000 F'),
    duration: t('2 mois', '2 months'),
    program: p(
      ['Modélisation 2D/3D', '2D/3D modelling'],
      ['Plans et élévations', 'Plans and elevations'],
      ['Vues 3D, coupes et façades', '3D views, sections and elevations'],
      ['Outils BIM/MEP', 'BIM/MEP tools'],
      ['Documents techniques', 'Technical documents'],
      ['Conception paramétrique', 'Parametric design'],
      ['Rendu et animation', 'Rendering and animation'],
      ['Installation du logiciel REVIT gratuite', 'Free installation of REVIT'],
    ),
  },
  {
    slug: 'formation-lumion',
    title: t('Formation Lumion', 'Lumion Training'),
    software: 'Lumion',
    price: 50000,
    priceLabel: t('50.000F', '50,000 F'),
    duration: t('1 mois', '1 month'),
    program: p(
      ['Importation du fichier', 'Importing the file'],
      ['Positionnement du fichier', 'Positioning the file'],
      ['Aménagement', 'Landscaping and layout'],
      ['Réglage de la lumière', 'Lighting settings'],
      ['Positionnement du soleil', 'Sun positioning'],
      ['Décoration intérieure et extérieure', 'Interior and exterior decoration'],
      ['Technique de prise de photo et de vidéo', 'Photo and video capture techniques'],
      ['Installation du logiciel Lumion 8-12,5 gratuite', 'Free installation of Lumion 8-12.5'],
    ),
  },
  {
    slug: 'formation-rsa',
    title: t('Formation RSA', 'RSA Training'),
    software: 'Robot Structural Analysis',
    price: 150000,
    priceLabel: t('150.000F', '150,000 F'),
    duration: t('3 mois', '3 months'),
    program: p(
      ['Introduction à Robot Structural Analysis', 'Introduction to Robot Structural Analysis'],
      ['Modélisation des structures', 'Structural modelling'],
      ['Analyse des charges et contraintes', 'Load and stress analysis'],
      ['Calculs structurels avancés', 'Advanced structural calculations'],
      ['Optimisation des structures', 'Structural optimisation'],
      ['Rapports techniques détaillés', 'Detailed technical reports'],
      ['Intégration avec AutoCAD et Revit', 'Integration with AutoCAD and Revit'],
      ['Installation du logiciel RSA gratuite', 'Free installation of RSA'],
    ),
  },
  {
    slug: 'formation-d5-render',
    title: t('Formation D5 Render', 'D5 Render Training'),
    software: 'D5 Render',
    price: 100000,
    priceLabel: t('100.000F', '100,000 F'),
    duration: t('4 mois', '4 months'),
    program: p(
      ['Introduction à D5 Render', 'Introduction to D5 Render'],
      ['Importation de modèles 3D', 'Importing 3D models'],
      ['Matériaux et textures avancés', 'Advanced materials and textures'],
      ['Éclairage et illumination réaliste', 'Realistic lighting and illumination'],
      ['Animation et scènes dynamiques', 'Animation and dynamic scenes'],
      ['Rendu en temps réel', 'Real-time rendering'],
      ['Export de vidéos et images HD', 'Exporting HD videos and images'],
      ['Installation de D5 Render gratuite', 'Free installation of D5 Render'],
    ),
  },
  {
    slug: 'formation-graitec',
    title: t('Formation Graitec', 'Graitec Training'),
    software: 'Graitec',
    price: 170000,
    priceLabel: t('170.000F', '170,000 F'),
    duration: t('3 mois', '3 months'),
    program: p(
      ['Présentation de la suite Graitec', 'Overview of the Graitec suite'],
      ['Modélisation BIM avancée', 'Advanced BIM modelling'],
      ['Calculs de structures complexes', 'Complex structural calculations'],
      ['Gestion des projets de construction', 'Construction project management'],
      ['Intégration des différents modules', 'Integrating the different modules'],
      ['Réalisation de projets complets', 'Completing full projects'],
      ['Export et échange de données', 'Data export and exchange'],
      ['Installation de Graitec gratuite', 'Free installation of Graitec'],
    ),
  },
  {
    slug: 'formation-metre',
    title: t('Formation Métré', 'Quantity Surveying Training'),
    software: 'TCQ · AvancIT · Métré Express',
    price: 150000,
    monthly: 50000,
    priceLabel: t('150.000F', '150,000 F'),
    priceNote: t('Mensualité : 50.000F', 'Monthly instalment: 50,000 F'),
    duration: t('3 mois', '3 months'),
    program: p(
      ['Introduction au métré et décompte quantitatif', 'Introduction to quantity surveying and take-off'],
      ['Cahier des charges et analyse des prix unitaires', 'Specifications and unit price analysis'],
      ['Logiciels de métré (TCQ, AvancIT, Métré Express)', 'Quantity surveying software (TCQ, AvancIT, Métré Express)'],
      ['Établissement des bordereaux de prix', 'Preparing bills of quantities'],
      ['Calcul des quantités de matériaux et ouvrages', 'Calculating quantities of materials and works'],
      ['Rédaction des mémoires techniques', 'Writing technical reports'],
      ['Consultation des entreprises et analyse des offres', 'Contractor consultation and bid analysis'],
      ['Installation des logiciels de métré gratuits', 'Free installation of quantity surveying software'],
    ),
  },
].map((f, order) => ({ isPack: false, badge: t('', ''), priceNote: t('', ''), duration: t('', ''), highlights: [], ...f, order, active: true }));

/* ─── Catégories de réalisations ────────────────────────── */
export const categoriesSeed = [
  ['construction', t('Construction', 'Construction')],
  ['renovation', t('Rénovation', 'Renovation')],
  ['beton', t('Béton Armé', 'Reinforced Concrete')],
  ['plomberie', t('Plomberie', 'Plumbing')],
  ['electricite', t('Électricité', 'Electrical')],
  ['public', t('Travaux Publics', 'Public Works')],
  ['formation', t('Formations', 'Training')],
].map(([slug, name], order) => ({ slug, name, order, active: true }));

/* ─── Réalisations ──────────────────────────────────────── */
export const realisationsSeed = [
  ['residence-les-luminaires', 'construction', '1512917774080-9991f1c4c750',
    t('Résidence "Les Luminaires"', '"Les Luminaires" Residence'),
    t("Construction d'une résidence moderne de 12 appartements avec des espaces verts intégrés et des équipements de haute qualité.",
      'Construction of a modern 12-apartment residence with integrated green spaces and high-quality amenities.'),
    t('Résidence moderne', 'Modern residence')],
  ['renovation-de-bureaux', 'renovation', '1545324418-cc1a3fa10c00',
    t('Rénovation de bureaux', 'Office Renovation'),
    t("Transformation complète d'un ancien entrepôt en espaces de bureaux modernes et fonctionnels pour une entreprise de technologie.",
      'Complete conversion of a former warehouse into modern, functional office space for a technology company.'),
    t('Bureau rénové', 'Renovated office')],
  ['structure-beton-arme-immeuble', 'beton', '1545235617-9465d2a55698',
    t('Structure béton armé pour immeuble', 'Reinforced Concrete Structure for a Building'),
    t('Calcul et réalisation de la structure en béton armé pour un immeuble de 5 étages avec sous-sol dans le centre-ville de Dakar.',
      'Design and construction of the reinforced concrete structure for a 5-storey building with a basement in downtown Dakar.'),
    t('Structure béton armé', 'Reinforced concrete structure')],
  ['systeme-de-plomberie-complet', 'plomberie', '1600566752355-35792bedcfea',
    t('Système de plomberie complet', 'Complete Plumbing System'),
    t("Installation complète du système de plomberie pour un complexe résidentiel de 20 villas avec réseau d'eau chaude et froide.",
      'Complete plumbing installation for a residential complex of 20 villas, with hot and cold water networks.'),
    t('Installation plomberie', 'Plumbing installation')],
  ['installation-electrique-industrielle', 'electricite', '1621905252507-b35492cc74b4',
    t('Installation électrique industrielle', 'Industrial Electrical Installation'),
    t('Réalisation du système électrique complet pour une usine de production avec tableau général basse tension et éclairage LED.',
      'Complete electrical system for a production plant, including a main low-voltage switchboard and LED lighting.'),
    t('Installation électrique', 'Electrical installation')],
  ['amenagement-place-publique', 'public', '1571019613454-1cb2f99b2d8b',
    t("Aménagement d'une place publique", 'Public Square Development'),
    t('Création d\'un espace public avec fontaine, éclairage LED et mobilier urbain dans le centre-ville de Dakar.',
      'Creation of a public space with a fountain, LED lighting and street furniture in downtown Dakar.'),
    t('Aménagement urbain', 'Urban development')],
  ['session-formation-autocad', 'formation', '1516321318423-f06f85e504b3',
    t('Session de formation AutoCAD', 'AutoCAD Training Session'),
    t("Formation intensive d'un mois pour 15 professionnels du BTP sur les techniques avancées de conception avec AutoCAD 2024.",
      'One-month intensive training for 15 construction professionals on advanced design techniques with AutoCAD 2024.'),
    t('Session de formation', 'Training session')],
  ['lotissement-les-jardins-du-soleil', 'construction', '1545324418-cc1a3fa10c00',
    t('Lotissement "Les Jardins du Soleil"', '"Les Jardins du Soleil" Housing Estate'),
    t("Aménagement d'un lotissement de 50 parcelles avec viabilisation complète, voies d'accès et éclairage public.",
      'Development of a 50-plot housing estate with full servicing, access roads and street lighting.'),
    t('Lotissement', 'Housing estate')],
].map(([slug, category, photo, title, description, alt], order) => ({
  slug, category, title, description, cover: img(u(photo), alt.fr, alt.en), order, active: true,
}));

/* ─── Partenaires ───────────────────────────────────────── */
export const partnersSeed = [
  'Lafarge', 'Sénégal Matériaux', 'AutoDesk', 'Graphisoft', 'Sonatel',
  'Béton Sénégal', 'Ciments du Sahel', 'SOTRACO', 'EDF', 'Volvo CE',
].map((name, order) => ({ name, order, active: true }));

/* ─── Import non destructif ─────────────────────────────── */
export async function seedIfEmpty({ log = console.log } = {}) {
  const report = [];

  if (!(await Settings.exists({ key: 'main' }))) {
    await Settings.create(settingsSeed);
    report.push('paramètres');
  }
  const seedCollection = async (Model, docs, label) => {
    if ((await Model.estimatedDocumentCount()) > 0) return;
    await Model.insertMany(docs);
    report.push(`${docs.length} ${label}`);
  };

  await seedCollection(Service, servicesSeed, 'services');
  await seedCollection(Formation, formationsSeed, 'formations');
  await seedCollection(Category, categoriesSeed, 'catégories');

  if ((await Realisation.estimatedDocumentCount()) === 0) {
    const cats = await Category.find().select('slug').lean();
    const bySlug = Object.fromEntries(cats.map((c) => [c.slug, c._id]));
    await Realisation.insertMany(realisationsSeed.map((r) => ({ ...r, category: bySlug[r.category] || null })));
    report.push(`${realisationsSeed.length} réalisations`);
  }
  await seedCollection(Partner, partnersSeed, 'partenaires');

  log(report.length ? `[seed] Contenu initial importé : ${report.join(', ')}` : '[seed] Base déjà remplie : rien à importer.');
  return report;
}
