/**
 * NOCT WEBSITES - Main Application Entrypoint
 */

import { renderNavbar } from './navbar.js';
import { renderFooter } from './footer.js';

export function initPage(activePageTitle = '') {
  // Render common layout components
  renderNavbar(activePageTitle);
  renderFooter();

  // Initialize intersection observers for gentle reveal
  initScrollAnimations();
}

function initScrollAnimations() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return; // Respect accessibility preference
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  document.querySelectorAll('.card, .step-card, .section-header').forEach(el => {
    observer.observe(el);
  });
}
