/**
 * NOCT WEBSITES - Portfolio Projects Data
 * 
 * To add a new project in the future, simply copy one of the objects below
 * and add it to the array. Genuine client projects can be added here with
 * type: "Client Project".
 */

export const projects = [
  {
    id: 'apex-advisory',
    title: 'Apex Corporate Advisory',
    category: 'Business Website',
    badge: 'Concept Project',
    isDemo: true,
    summary: 'A refined, executive dark-themed business website showcasing corporate consulting, advisory practices, and client engagement workflows.',
    description: 'Designed for a high-level strategic advisory consultancy. Features minimalist typography, structured service cards, responsive team directory, and an interactive consultation booking workflow.',
    deliverables: ['Responsive 5-page layout', 'Consultation inquiry form', 'Client case study layouts', 'Interactive service accordion'],
    technologies: ['Semantic HTML5', 'Modern CSS Grid', 'Vanilla JavaScript', 'Accessibility WCAG AA'],
    palette: ['#0A0F1D', '#1E293B', '#2563EB', '#60A5FA', '#FFFFFF'],
    previewStyle: {
      accentColor: '#2563EB',
      pattern: 'corporate'
    }
  },
  {
    id: 'aura-studio',
    title: 'Aura Studio & Visuals',
    category: 'Portfolio Website',
    badge: 'Concept Project',
    isDemo: true,
    summary: 'An immersive digital portfolio crafted for creative directors, photographers, and independent visual designers.',
    description: 'Emphasizes high-resolution imagery, subtle ambient glows, editorial typography, and an interactive masonry exhibition layout that works smoothly across touchscreens.',
    deliverables: ['Masonry media gallery', 'Full-screen project lightbox modal', 'About & Exhibition history', 'Direct commission inquiry form'],
    technologies: ['CSS Grid & Flexbox', 'Intersection Observer API', 'Custom Modal Engine', 'Responsive Images'],
    palette: ['#080B12', '#181E29', '#3B82F6', '#93C5FD', '#FFFFFF'],
    previewStyle: {
      accentColor: '#3B82F6',
      pattern: 'creative'
    }
  },
  {
    id: 'novaflow-analytics',
    title: 'NovaFlow Analytics',
    category: 'Landing Page',
    badge: 'Concept Project',
    isDemo: true,
    summary: 'A high-impact, conversion-optimized SaaS product landing page designed to communicate value propositions with clarity.',
    description: 'Built with a strong visual hierarchy, interactive feature comparison table, live pricing tier calculator, and high-contrast call-to-action sections engineered for user engagement.',
    deliverables: ['Single-page landing experience', 'Interactive pricing toggles', 'Feature metric highlights', 'Waitlist & Demo capture modal'],
    technologies: ['Modern CSS Custom Properties', 'Micro-interactions', 'Form Validation', 'SVG Data Visuals'],
    palette: ['#0B1329', '#1A233A', '#2563EB', '#38BDF8', '#FFFFFF'],
    previewStyle: {
      accentColor: '#38BDF8',
      pattern: 'tech'
    }
  },
  {
    id: 'lumina-artisans',
    title: 'Lumina Handcrafted Goods',
    category: 'Product & Service Website',
    badge: 'Concept Project',
    isDemo: true,
    summary: 'A boutique catalog showcase designed for premium physical products and custom handcrafted orders.',
    description: 'Features high-touch product galleries, specification drawers, interactive quote request builders, and transparent craftsmanship storytelling.',
    deliverables: ['Product catalog grid', 'Detail modal with specifications', 'Custom commission inquiry workflow', 'Studio story page'],
    technologies: ['Fluid Responsive Typography', 'Custom Tab Navigation', 'Local Storage Wishlist Mock', 'CSS Backdrop Filters'],
    palette: ['#0D1117', '#1F2937', '#2563EB', '#818CF8', '#FFFFFF'],
    previewStyle: {
      accentColor: '#818CF8',
      pattern: 'boutique'
    }
  },
  {
    id: 'vanguard-defense',
    title: 'Vanguard Systems',
    category: 'Website Redesign',
    badge: 'Concept Project',
    isDemo: true,
    summary: 'A complete modernization of a legacy enterprise infrastructure portal into a swift, high-performance web presence.',
    description: 'Demonstrates before-and-after improvements in page load speed, mobile navigation responsiveness, keyboard focus management, and streamlined architecture.',
    deliverables: ['Modular component architecture', 'Refreshed brand system', 'Mobile hamburger drawer', 'Security whitepaper downloads'],
    technologies: ['Zero-dependency JavaScript', 'CSS CSS Variables', 'Semantic HTML5', 'Responsive Tables'],
    palette: ['#080B12', '#151D2C', '#1D4ED8', '#60A5FA', '#FFFFFF'],
    previewStyle: {
      accentColor: '#1D4ED8',
      pattern: 'defense'
    }
  },
  {
    id: 'orbit-workspaces',
    title: 'Orbit Flexible Workspaces',
    category: 'Custom Website Solutions',
    badge: 'Concept Project',
    isDemo: true,
    summary: 'A dynamic workspace booking and multi-location exploration website tailored for modern coworking networks.',
    description: 'Integrates multi-location floor selector tabs, interactive amenity matrices, and a custom multi-step office tour scheduling interface.',
    deliverables: ['Location directory filter', 'Interactive tour booking intake', 'Amenity comparison grid', 'Google Maps coordinate preview'],
    technologies: ['Dynamic DOM Rendering', 'Multi-step Form Flow', 'Form Validation', 'CSS Custom Animations'],
    palette: ['#0A0F1D', '#1E293B', '#2563EB', '#60A5FA', '#FFFFFF'],
    previewStyle: {
      accentColor: '#2563EB',
      pattern: 'workspace'
    }
  }
];
