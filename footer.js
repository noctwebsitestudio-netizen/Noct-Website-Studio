/**
 * NOCT WEBSITES - Reusable Footer Component
 */

import { siteConfig } from './config.js';

export function renderFooter() {
  const mountEl = document.getElementById('footer-mount');
  if (!mountEl) return;

  const currentYear = new Date().getFullYear();

  // Contact section formatting (does not show fake info if unconfigured)
  let contactHtml = '';
  const { email, phone, whatsapp, pendingMessage } = siteConfig.contact;

  if (email || phone || whatsapp) {
    contactHtml = `
      <ul class="footer-links">
        ${email ? `<li><a href="mailto:${email}" class="footer-link">${email}</a></li>` : ''}
        ${phone ? `<li><a href="tel:${phone}" class="footer-link">${phone}</a></li>` : ''}
        ${whatsapp ? `<li><a href="https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}" class="footer-link">WhatsApp Inquiries</a></li>` : ''}
      </ul>
    `;
  } else {
    contactHtml = `
      <p style="font-size: 0.875rem; color: var(--color-text-dim); line-height: 1.6; margin-bottom: 0.75rem;">
        ${pendingMessage}
      </p>
      <a href="start-project.html" class="btn btn-sm btn-secondary">Submit Project Brief</a>
    `;
  }

  const footerHtml = `
    <footer class="site-footer" role="contentinfo">
      <div class="container">
        <div class="footer-grid">
          <!-- Col 1: Brand Info -->
          <div>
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
            <p class="footer-brand-desc">
              ${siteConfig.brand.shortDescription}
            </p>
            <p style="font-size: 0.85rem; color: var(--color-text-dim); margin-top: 0.75rem;">
              "${siteConfig.brand.statement}"
            </p>
          </div>

          <!-- Col 2: Navigation Links -->
          <div>
            <h4 class="footer-heading">Navigation</h4>
            <ul class="footer-links">
              <li><a href="index.html" class="footer-link">Home</a></li>
              <li><a href="services.html" class="footer-link">Services</a></li>
              <li><a href="work.html" class="footer-link">Our Work</a></li>
              <li><a href="start-project.html" class="footer-link">Start a Project</a></li>
              <li><a href="contact.html" class="footer-link">Contact</a></li>
            </ul>
          </div>

          <!-- Col 3: Services Catalog -->
          <div>
            <h4 class="footer-heading">Services</h4>
            <ul class="footer-links">
              ${siteConfig.services.map(s => `
                <li><a href="services.html#${s.id}" class="footer-link">${s.name}</a></li>
              `).join('')}
            </ul>
          </div>

          <!-- Col 4: Project Inquiries / Contact -->
          <div>
            <h4 class="footer-heading">Client Inquiries</h4>
            ${contactHtml}
          </div>
        </div>

        <!-- Footer Bottom Legal & Copyright -->
        <div class="footer-bottom">
          <div>
            &copy; ${currentYear} ${siteConfig.brand.name}. All rights reserved.
          </div>

          <div class="footer-legal-links">
            <a href="terms.html" class="footer-link">Terms &amp; Policies</a>
            <a href="privacy.html" class="footer-link">Privacy Policy</a>
            <a href="admin.html" class="footer-link" style="opacity: 0.7;" title="Agency Inquiries Dashboard">Owner Portal</a>
          </div>
        </div>
      </div>
    </footer>
  `;

  mountEl.innerHTML = footerHtml;
}
