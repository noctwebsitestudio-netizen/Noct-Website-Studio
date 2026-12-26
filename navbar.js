/**
 * NOCT WEBSITES - Reusable Navigation Bar Component
 */

import { siteConfig } from './config.js';

export function renderNavbar(activePage = '') {
  const mountEl = document.getElementById('navbar-mount');
  if (!mountEl) return;

  const currentPath = window.location.pathname.split('/').pop() || 'index.html';

  const navHtml = `
    <nav class="navbar" id="site-nav" role="navigation" aria-label="Main Navigation">
      <div class="container nav-container">
        <!-- Brand Wordmark -->
        <a href="index.html" class="brand-logo" aria-label="NOCT WEBSITES Home">
          <div class="brand-icon-box" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 64 64" fill="none">
              <path d="M18 46 L18 18 L26 18 L38 36 L38 18 L46 18 L46 46 L38 46 L26 28 L26 46 Z" fill="#3B82F6" />
              <circle cx="46" cy="18" r="4" fill="#60A5FA" />
            </svg>
          </div>
          <div class="brand-text">
            <span class="brand-noct">NOCT</span>
            <span class="brand-websites">WEBSITES</span>
            <span class="brand-dot" aria-hidden="true"></span>
          </div>
        </a>

        <!-- Desktop Navigation Links -->
        <ul class="nav-menu" role="menubar">
          ${siteConfig.navLinks.map(link => {
            const isActive = activePage === link.label || currentPath === link.path || (link.path === 'index.html' && (currentPath === '' || currentPath === 'index.html'));
            return `
              <li role="none">
                <a href="${link.path}" class="nav-link ${isActive ? 'active' : ''}" role="menuitem">
                  ${link.label}
                </a>
              </li>
            `;
          }).join('')}
        </ul>

        <!-- Nav CTA & Mobile Hamburger -->
        <div class="nav-actions">
          <a href="start-project.html" class="btn btn-primary btn-desktop">
            Start Your Project
          </a>

          <button class="hamburger-btn" id="hamburger-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="Toggle Navigation Menu">
            <span class="hamburger-line" aria-hidden="true"></span>
            <span class="hamburger-line" aria-hidden="true"></span>
            <span class="hamburger-line" aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </nav>

    <!-- Mobile Navigation Drawer -->
    <div class="mobile-nav-drawer" id="mobile-nav" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
      <ul class="mobile-menu-list">
        ${siteConfig.navLinks.map(link => {
          const isActive = activePage === link.label || currentPath === link.path;
          return `
            <li>
              <a href="${link.path}" class="mobile-nav-link ${isActive ? 'active' : ''}">
                ${link.label}
              </a>
            </li>
          `;
        }).join('')}
      </ul>

      <div class="mobile-nav-footer">
        <a href="start-project.html" class="btn btn-primary btn-block mb-3">
          Start Your Project
        </a>
        <p class="text-center" style="font-size: 0.85rem; color: var(--color-text-dim);">
          ${siteConfig.brand.statement}
        </p>
      </div>
    </div>
  `;

  mountEl.innerHTML = navHtml;

  // Initialize interactive behaviors
  initNavInteractions();
}

function initNavInteractions() {
  const nav = document.getElementById('site-nav');
  const toggleBtn = document.getElementById('hamburger-toggle');
  const mobileDrawer = document.getElementById('mobile-nav');

  if (!toggleBtn || !mobileDrawer) return;

  // Scroll effect for translucent blur
  const onScroll = () => {
    if (window.scrollY > 20) {
      nav?.classList.add('scrolled');
    } else {
      nav?.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu toggle
  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
    mobileDrawer.classList.toggle('open');
    document.body.style.overflow = !isExpanded ? 'hidden' : '';
  });

  // Close drawer when clicking a link
  const links = mobileDrawer.querySelectorAll('.mobile-nav-link, .btn');
  links.forEach(link => {
    link.addEventListener('click', () => {
      toggleBtn.setAttribute('aria-expanded', 'false');
      mobileDrawer.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close drawer on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
      toggleBtn.setAttribute('aria-expanded', 'false');
      mobileDrawer.classList.remove('open');
      document.body.style.overflow = '';
      toggleBtn.focus();
    }
  });
}
