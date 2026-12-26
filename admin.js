/**
 * NOCT WEBSITES - Agency Owner Admin Dashboard Controller
 * 
 * Secure Administrator Workflow:
 * 1. Checks Supabase connection & Row Level Security status.
 * 2. Authenticates administrator via Supabase Auth (email/password).
 * 3. Fetches live submissions from public.project_requests using admin session token.
 * 4. Enables live status updates and record deletion directly in Supabase.
 * 5. Provides instant JSON and CSV export of customer inquiries.
 */

import { storageService } from './storage.js';

export async function initAdminDashboard() {
  const mount = document.getElementById('admin-inquiries-mount');
  if (!mount) return;

  // Initialize backend settings from server /api/config if not already set
  await storageService.initBackendConfig();

  let currentFilter = 'all';
  let loadedInquiries = [];

  const authCard = document.getElementById('admin-auth-card');
  const contentSection = document.getElementById('admin-content-section');
  const userInfo = document.getElementById('admin-user-info');
  const emailDisplay = document.getElementById('admin-email-display');
  const authBadge = document.getElementById('auth-status-badge');
  const backendBadge = document.getElementById('backend-status-badge');
  const backendDetails = document.getElementById('backend-status-details');

  const updateAuthUI = () => {
    const backendStatus = storageService.checkBackendStatus();
    const session = storageService.getAdminSession();

    // Update connection status badge
    if (backendBadge) {
      backendBadge.textContent = backendStatus.label;
      backendBadge.className = `badge ${backendStatus.configured ? 'badge-success' : 'badge-concept'}`;
    }
    if (backendDetails) {
      backendDetails.textContent = backendStatus.details;
    }

    if (backendStatus.configured) {
      // Supabase is configured: require administrator login
      if (session) {
        if (authCard) authCard.style.display = 'none';
        if (contentSection) contentSection.style.display = 'block';
        if (userInfo) userInfo.style.display = 'flex';
        if (emailDisplay) emailDisplay.textContent = session.user?.email || 'Administrator';
        if (authBadge) authBadge.style.display = 'inline-flex';
        return true;
      } else {
        if (authCard) authCard.style.display = 'block';
        if (contentSection) contentSection.style.display = 'none';
        if (userInfo) userInfo.style.display = 'none';
        if (authBadge) authBadge.style.display = 'none';
        return false;
      }
    } else {
      // Local mode: allow viewing local store
      if (authCard) authCard.style.display = 'none';
      if (contentSection) contentSection.style.display = 'block';
      if (userInfo) userInfo.style.display = 'none';
      if (authBadge) authBadge.style.display = 'none';
      return true;
    }
  };

  const loadAndRender = async () => {
    const isAuthenticatedOrLocal = updateAuthUI();
    if (!isAuthenticatedOrLocal) return;

    try {
      mount.innerHTML = `
        <div style="text-align: center; padding: 3rem; color: var(--color-text-muted);">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2.5" style="animation: spin 1s linear infinite; margin-bottom: 0.5rem;">
            <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
            <path d="M12 2a10 10 0 0 1 10 10"></path>
          </svg>
          <p>Loading inquiries from database...</p>
        </div>
      `;

      loadedInquiries = await storageService.fetchSupabaseInquiries();
      renderInquiriesList();
    } catch (err) {
      console.error('Failed to load inquiries:', err);
      mount.innerHTML = `
        <div style="text-align: center; padding: 3rem; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: var(--radius-md);">
          <p style="color: var(--color-error); font-weight: 600; margin-bottom: 0.5rem;">
            Unable to load inquiries from Supabase
          </p>
          <p style="color: var(--color-text-muted); font-size: 0.85rem; margin-bottom: 1rem;">
            ${err.message}
          </p>
          <button class="btn btn-sm btn-secondary" id="retry-load-btn">
            Retry Connection
          </button>
        </div>
      `;
      document.getElementById('retry-load-btn')?.addEventListener('click', loadAndRender);
    }
  };

  const renderInquiriesList = () => {
    const filtered = currentFilter === 'all'
      ? loadedInquiries
      : loadedInquiries.filter(i => (i.status || 'New').toLowerCase() === currentFilter.toLowerCase());

    const countEl = document.getElementById('inquiries-count-badge');
    if (countEl) countEl.textContent = `${filtered.length} total`;

    if (filtered.length === 0) {
      mount.innerHTML = `
        <div style="text-align: center; padding: 4rem 2rem; background: #0A0F1D; border: 1px dashed var(--color-border); border-radius: var(--radius-md);">
          <p style="color: var(--color-text-muted); font-size: 1.1rem; margin-bottom: 1rem;">
            No inquiries found matching the "${currentFilter}" filter.
          </p>
          <a href="start-project.html" target="_blank" class="btn btn-sm btn-secondary">
            Test the Start a Project Form &rarr;
          </a>
        </div>
      `;
      return;
    }

    mount.innerHTML = filtered.map(item => `
      <div class="card mb-3" style="padding: 1.5rem; background: #0C1222; border-color: ${item.status === 'New' ? 'rgba(37, 99, 235, 0.5)' : 'var(--color-border)'};">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.25rem;">
              <span style="font-family: var(--font-mono); font-size: 0.95rem; font-weight: 700; color: var(--color-primary-light);">
                ${item.id}
              </span>
              <span class="badge ${getStatusBadgeClass(item.status)}">
                ${item.status || 'New'}
              </span>
              <span style="font-size: 0.75rem; color: var(--color-text-dim);">
                ${new Date(item.submittedAt).toLocaleString()}
              </span>
            </div>
            <h3 style="font-size: 1.35rem; margin-bottom: 0.25rem;">
              ${item.businessName || 'Unnamed Business'}
            </h3>
            <div style="font-size: 0.85rem; color: var(--color-text-muted);">
              <strong>Category:</strong> ${item.businessType}${item.businessTypeOther ? ` (${item.businessTypeOther})` : ''} &bull; 
              <strong>Scope:</strong> ${item.numberOfPages} Pages &bull; 
              <strong>Storage:</strong> ${item.storageLocation || 'Supabase Database'}
            </div>
          </div>

          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <select class="form-select status-select" data-id="${item.id}" style="padding: 0.35rem 0.75rem; font-size: 0.85rem; width: auto;">
              <option value="New" ${item.status === 'New' ? 'selected' : ''}>Status: New</option>
              <option value="In Review" ${item.status === 'In Review' ? 'selected' : ''}>In Review</option>
              <option value="Contacted" ${item.status === 'Contacted' ? 'selected' : ''}>Contacted</option>
              <option value="Quoted" ${item.status === 'Quoted' ? 'selected' : ''}>Quoted</option>
              <option value="Won" ${item.status === 'Won' ? 'selected' : ''}>Won (Accepted)</option>
              <option value="Closed" ${item.status === 'Closed' ? 'selected' : ''}>Closed / Archived</option>
            </select>
            <button class="btn btn-sm btn-secondary view-inquiry-detail-btn" data-id="${item.id}">
              Inspect 16 Answers &rarr;
            </button>
            <button class="btn-icon-danger delete-inquiry-btn" data-id="${item.id}" title="Delete Inquiry">
              &times;
            </button>
          </div>
        </div>

        <div style="background: #080B14; border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 0.85rem 1rem; font-size: 0.9rem; color: var(--color-text-light);">
          <strong>Contact:</strong> Phone: ${item.contactNumber || '—'} | WhatsApp: ${item.whatsappNumber || '—'} | 
          <strong>Services/Products:</strong> ${item.servicesOrProducts || 'None provided'}
        </div>
      </div>
    `).join('');

    attachActionListeners();
  };

  const attachActionListeners = () => {
    // Status change
    document.querySelectorAll('.status-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const id = select.getAttribute('data-id');
        const newStatus = e.target.value;
        await storageService.updateSupabaseInquiryStatus(id, newStatus);
        const item = loadedInquiries.find(i => i.id === id);
        if (item) item.status = newStatus;
        renderInquiriesList();
      });
    });

    // Inspect Details Modal
    document.querySelectorAll('.view-inquiry-detail-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const inquiry = loadedInquiries.find(i => i.id === id);
        if (inquiry) openInquiryDetailModal(inquiry);
      });
    });

    // Delete inquiry
    document.querySelectorAll('.delete-inquiry-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        if (confirm(`Are you sure you want to permanently delete inquiry ${id}?`)) {
          await storageService.deleteSupabaseInquiry(id);
          loadedInquiries = loadedInquiries.filter(i => i.id !== id);
          renderInquiriesList();
        }
      });
    });
  };

  // Login form handler
  const loginForm = document.getElementById('admin-login-form');
  const loginError = document.getElementById('admin-login-error');
  const loginBtn = document.getElementById('admin-login-btn');

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('admin-login-email')?.value;
    const password = document.getElementById('admin-login-password')?.value;

    if (loginError) loginError.style.display = 'none';
    if (loginBtn) {
      loginBtn.disabled = true;
      loginBtn.textContent = 'Verifying credentials...';
    }

    try {
      await storageService.adminLogin(email, password);
      loadAndRender();
    } catch (err) {
      if (loginError) {
        loginError.textContent = err.message;
        loginError.style.display = 'block';
      }
    } finally {
      if (loginBtn) {
        loginBtn.disabled = false;
        loginBtn.textContent = 'Sign In to Inquiries Portal';
      }
    }
  });

  // Logout handler
  document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
    storageService.adminLogout();
    loadAndRender();
  });

  // Refresh handler
  document.getElementById('refresh-inquiries-btn')?.addEventListener('click', () => {
    loadAndRender();
  });

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.getAttribute('data-filter') || 'all';
      renderInquiriesList();
    });
  });

  // Export buttons
  document.getElementById('export-json-btn')?.addEventListener('click', () => {
    storageService.exportAsJSON(loadedInquiries);
  });
  document.getElementById('export-csv-btn')?.addEventListener('click', () => {
    storageService.exportAsCSV(loadedInquiries);
  });

  // Settings Save Form
  const settingsForm = document.getElementById('backend-settings-form');
  settingsForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const url = document.getElementById('cfg-supabase-url')?.value.trim();
    const key = document.getElementById('cfg-supabase-key')?.value.trim();
    const webhook = document.getElementById('cfg-webhook-url')?.value.trim();

    storageService.saveBackendSettings({
      supabaseUrl: url,
      supabaseAnonKey: key,
      webhookUrl: webhook
    });

    alert('Supabase connection settings updated successfully!');
    loadAndRender();
  });

  // Populate existing settings
  const existingCfg = storageService.getBackendSettings();
  const setInput = (id, val) => {
    const el = document.getElementById(id);
    if (el && val) el.value = val;
  };
  setInput('cfg-supabase-url', existingCfg.supabaseUrl);
  setInput('cfg-supabase-key', existingCfg.supabaseAnonKey);
  setInput('cfg-webhook-url', existingCfg.webhookUrl);

  // Initial load
  loadAndRender();
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'New': return 'badge-concept';
    case 'In Review': return 'badge-warning';
    case 'Won': return 'badge-success';
    case 'Contacted': return 'badge-concept';
    default: return 'badge-concept';
  }
}

function openInquiryDetailModal(item) {
  let modalEl = document.getElementById('inquiry-modal');
  if (!modalEl) {
    modalEl = document.createElement('div');
    modalEl.id = 'inquiry-modal';
    modalEl.className = 'modal-backdrop';
    document.body.appendChild(modalEl);
  }

  const socialLinks = Array.isArray(item.socialMediaLinks) && item.socialMediaLinks.length
    ? item.socialMediaLinks.map(s => `<div>&bull; ${s}</div>`).join('')
    : 'None Provided';

  modalEl.innerHTML = `
    <div class="modal-dialog" style="max-width: 800px;" role="dialog" aria-modal="true">
      <div class="modal-header">
        <div>
          <span style="font-family: var(--font-mono); font-size: 0.85rem; color: var(--color-primary-light);">
            PROJECT BRIEF: ${item.id}
          </span>
          <h3 style="font-size: 1.4rem;">${item.businessName}</h3>
        </div>
        <button class="modal-close-btn" id="inquiry-modal-close">&times;</button>
      </div>

      <div class="modal-body">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
          <!-- SECTION A -->
          <div style="background: #090E1B; border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 1.25rem;">
            <h4 style="color: var(--color-primary-light); font-size: 0.9rem; text-transform: uppercase; margin-bottom: 0.75rem;">
              Section A: Business Information
            </h4>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>1. Business Name:</strong> ${item.businessName}</p>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>2. Business Type:</strong> ${item.businessType} ${item.businessTypeOther ? `(${item.businessTypeOther})` : ''}</p>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>6. Services/Products:</strong> ${item.servicesOrProducts || 'None provided'}</p>
            <p style="font-size: 0.875rem;"><strong>5. Number of Pages:</strong> ${item.numberOfPages}</p>
          </div>

          <!-- SECTION B -->
          <div style="background: #090E1B; border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 1.25rem;">
            <h4 style="color: var(--color-primary-light); font-size: 0.9rem; text-transform: uppercase; margin-bottom: 0.75rem;">
              Section B: Branding
            </h4>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>3. Has Logo:</strong> ${item.hasLogo} (${item.logoFileName || 'None'})</p>
            ${item.logoFilePreview ? `<img src="${item.logoFilePreview}" style="max-height: 50px; margin-bottom: 0.5rem; border-radius: 4px; border: 1px solid var(--color-border);" alt="Logo preview">` : ''}
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>4. Brand Colors:</strong> ${item.brandColors || 'You decide'}</p>
            <p style="font-size: 0.875rem;"><strong>16. Main Colors:</strong> ${item.mainColors || 'You decide'}</p>
          </div>

          <!-- SECTION C -->
          <div style="background: #090E1B; border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 1.25rem;">
            <h4 style="color: var(--color-primary-light); font-size: 0.9rem; text-transform: uppercase; margin-bottom: 0.75rem;">
              Section C: Contact &amp; Online
            </h4>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>7. Contact Number:</strong> ${item.contactNumber || 'Not provided'}</p>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>8. WhatsApp:</strong> ${item.whatsappNumber || 'Not provided'}</p>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>9. Address:</strong> ${item.address || 'Not provided'}</p>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>10. Google Maps:</strong> ${item.googleMapsLocation && item.googleMapsLocation !== 'Not Provided' ? `<a href="${item.googleMapsLocation}" target="_blank" rel="noopener noreferrer">View Map Link</a>` : 'Not Provided'}</p>
            <div style="font-size: 0.875rem;"><strong>11. Social Media:</strong> ${socialLinks}</div>
          </div>

          <!-- SECTION D -->
          <div style="background: #090E1B; border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 1.25rem;">
            <h4 style="color: var(--color-primary-light); font-size: 0.9rem; text-transform: uppercase; margin-bottom: 0.75rem;">
              Section D: Features &amp; Terms
            </h4>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>12. Online Booking:</strong> ${item.needOnlineBooking}</p>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>13. Animations:</strong> ${item.wantAnimations}</p>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>14. Moving Background:</strong> ${item.wantMovingBackground}</p>
            <p style="font-size: 0.875rem; margin-bottom: 0.4rem;"><strong>15. Mouse Effects:</strong> ${item.wantMouseEffects}</p>
            <p style="font-size: 0.875rem; color: var(--color-success);"><strong>Terms Agreed:</strong> ${item.termsAccepted ? 'Yes (Verified)' : 'No'}</p>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 1rem;">
          <button type="button" class="btn btn-secondary" id="inquiry-modal-done">Close Details</button>
        </div>
      </div>
    </div>
  `;

  modalEl.classList.add('active');
  document.body.style.overflow = 'hidden';

  const close = () => {
    modalEl.classList.remove('active');
    document.body.style.overflow = '';
  };

  document.getElementById('inquiry-modal-close')?.addEventListener('click', close);
  document.getElementById('inquiry-modal-done')?.addEventListener('click', close);
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });
}
