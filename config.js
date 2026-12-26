/**
 * NOCT WEBSITES - Central Configuration File
 * 
 * You can edit your company details, contact information, navigation,
 * and service offerings right here in this single file.
 */

export const siteConfig = {
  // Brand Identity
  brand: {
    name: 'NOCT WEBSITES',
    tagline: 'Websites Built to Make Your Business Stand Out.',
    subheadline: 'We design modern, responsive websites that help businesses establish their online presence and turn ideas into digital experiences.',
    statement: 'Your vision. Our digital craft.',
    shortDescription: 'Professional web design and development services dedicated to modern aesthetics, mobile responsiveness, and clean code.',
  },

  // Color Palette Reference (matches CSS variables in main.css)
  theme: {
    primaryElectric: '#2563EB',
    deepBlue: '#1D4ED8',
    almostBlack: '#080B12',
    darkSurface: '#111827',
    cardSurface: '#0F172A',
    borderColor: '#1E293B',
    textWhite: '#FFFFFF',
    textLightGray: '#F3F4F6',
    textMuted: '#94A3B8',
  },

  // Contact Information
  // Leave string empty ('') if not yet established. The website will gracefully
  // hide unconfigured channels or direct clients to the project form instead of showing fake data!
  contact: {
    email: '', // e.g. 'hello@noctwebsites.com' (leave empty until configured)
    whatsapp: '', // e.g. '+1234567890' (leave empty until configured)
    phone: '', // e.g. '+1234567890' (leave empty until configured)
    address: '', // Optional physical/office location
    socialLinks: {
      github: '',
      twitter: '',
      instagram: '',
      linkedin: '',
    },
    // Helpful guidance shown when contact methods are pending configuration
    pendingMessage: 'To discuss a new website, please submit your requirements through our Start a Project form. We will reach out directly through your preferred contact method.',
  },

  // Navigation Links
  navLinks: [
    { label: 'Home', path: 'index.html', route: '/' },
    { label: 'Services', path: 'services.html', route: '/services' },
    { label: 'Our Work', path: 'work.html', route: '/work' },
    { label: 'Start a Project', path: 'start-project.html', route: '/start-project' },
    { label: 'Contact', path: 'contact.html', route: '/contact' },
  ],

  // Services Catalog
  services: [
    {
      id: 'business',
      name: 'Business Websites',
      icon: 'briefcase',
      description: 'Modern websites for businesses looking to establish their online presence.',
      fullDescription: 'Establish trust and credibility with a fast, tailored business website. Designed to present your brand story, showcase core offerings, and capture customer inquiries seamlessly.',
      deliverables: [
        'Custom multi-page layout',
        'Mobile & tablet responsive design',
        'Contact & inquiry forms',
        'Google Maps integration support',
        'Domain & hosting deployment guidance'
      ],
      idealFor: 'Local businesses, consulting firms, corporate agencies, and service providers.'
    },
    {
      id: 'portfolio',
      name: 'Portfolio Websites',
      icon: 'palette',
      description: 'Beautiful portfolios for creators, freelancers, and professionals.',
      fullDescription: 'Showcase your creative work, case studies, or career achievements with visual elegance. Crafted with high-impact galleries, clean typography, and responsive presentation.',
      deliverables: [
        'Curated project showcase grid',
        'Interactive project detail view',
        'Biography & skill highlights',
        'Direct inquiry / booking contact options',
        'Optimized media loading'
      ],
      idealFor: 'Designers, photographers, developers, artists, and independent consultants.'
    },
    {
      id: 'landing',
      name: 'Landing Pages',
      icon: 'target',
      description: 'Focused landing pages designed around a clear message and call to action.',
      fullDescription: 'A single high-converting destination built to promote a specific product, event, or campaign with compelling hierarchy and zero clutter.',
      deliverables: [
        'Conversion-focused visual hierarchy',
        'Prominent call-to-action sections',
        'Feature breakdowns & benefit highlights',
        'Lightweight, ultra-fast loading speed',
        'Lead capture form integration'
      ],
      idealFor: 'Product launches, marketing campaigns, newsletter signups, and special events.'
    },
    {
      id: 'product-service',
      name: 'Product & Service Websites',
      icon: 'shopping-bag',
      description: 'Websites that showcase products and services professionally.',
      fullDescription: 'Detailed catalog-style presentation for businesses offering specialized goods or tiered services, complete with feature comparisons and inquiry routing.',
      deliverables: [
        'Structured product/service directory',
        'Feature breakdown tables & cards',
        'Interactive quote/order inquiry workflows',
        'Visual specifications and gallery',
        'Clear pricing and package presentation'
      ],
      idealFor: 'Specialty stores, equipment providers, service studios, and boutique agencies.'
    },
    {
      id: 'redesign',
      name: 'Website Redesign',
      icon: 'refresh-cw',
      description: 'Improve the appearance, usability, and responsiveness of an existing website.',
      fullDescription: 'Transform an outdated, slow, or hard-to-navigate website into a sleek, modern digital asset built to modern web standards.',
      deliverables: [
        'Design audit & usability evaluation',
        'Modernized visual identity & color scheme',
        'Mobile optimization & fluid layouts',
        'Code cleanup & speed improvements',
        'Preservation of key branding assets'
      ],
      idealFor: 'Businesses with legacy websites looking for a clean, professional refresh.'
    },
    {
      id: 'custom',
      name: 'Custom Website Solutions',
      icon: 'code',
      description: 'Websites tailored to individual project requirements.',
      fullDescription: 'Have unique workflows, multi-step customer inquiries, or special interactive requirements? We build custom web interfaces designed around your exact specifications.',
      deliverables: [
        'Tailored architecture & custom components',
        'Custom interactive logic & calculators',
        'Multi-step intake forms & dashboards',
        'Third-party API & service integration planning',
        'Comprehensive documentation & handover'
      ],
      idealFor: 'Ventures with unique feature requirements or bespoke workflow needs.'
    }
  ],

  // The 4-step agency workflow
  processSteps: [
    {
      step: '01',
      title: 'Tell Us Your Idea',
      description: 'The customer explains their business and website requirements using our structured project form.'
    },
    {
      step: '02',
      title: 'Plan the Website',
      description: 'We review the submitted details, clarify questions, and determine the realistic project scope.'
    },
    {
      step: '03',
      title: 'Design & Development',
      description: 'The website is built according to the agreed requirements with modern, mobile-friendly code.'
    },
    {
      step: '04',
      title: 'Review & Delivery',
      description: 'The customer reviews the completed work, requests included minor adjustments, and receives the agreed deliverables.'
    }
  ],

  // Core values / Why Choose NOCT WEBSITES
  values: [
    {
      title: 'Modern, Clean Design',
      description: 'Dark-themed aesthetics, intentional spacing, crisp typography, and subtle glowing accents that command attention.'
    },
    {
      title: 'Mobile-Friendly Layouts',
      description: 'Every layout is tested across smartphones, tablets, laptops, and wide monitors for flawless responsiveness.'
    },
    {
      title: 'Attention to Detail',
      description: 'From semantic HTML tags and keyboard accessibility to smooth transitions and clean form validation.'
    },
    {
      title: 'Clear Communication',
      description: 'Straightforward discussions, honest timelines, transparent policies, and no confusing technical jargon.'
    },
    {
      title: 'Project-Specific Solutions',
      description: 'No generic cookie-cutter templates. Every website structure is chosen specifically for your business goals.'
    }
  ]
};
