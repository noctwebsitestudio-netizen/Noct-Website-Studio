/**
 * NOCT WEBSITES - Project Submission & Storage Service
 * 
 * Secure Supabase Integration:
 * 1. Uses only the public Supabase Project URL and anon publishable key on the client.
 * 2. Maps the 16 customer questions cleanly to the `project_requests` database schema.
 * 3. Enforces Row Level Security (RLS): Anonymous visitors can only INSERT; only authenticated admins can SELECT/UPDATE/DELETE.
 * 4. Automatic draft saving in localStorage is fully preserved.
 * 5. Offline resilience: If network drops, inquiries are preserved locally and queued for retry.
 * 6. Admin Authentication: Secure session management via Supabase Auth for agency administrators in admin.html.
 */

const DRAFT_KEY = 'noct_project_form_draft_v1';
const INQUIRIES_KEY = 'noct_customer_inquiries_v1';
const SETTINGS_KEY = 'noct_storage_settings_v1';
const OFFLINE_QUEUE_KEY = 'noct_offline_submissions_queue_v1';
const AUTH_SESSION_KEY = 'noct_admin_session_v1';

// Sample initial inquiries for demo/testing when store is empty
const INITIAL_DEMO_INQUIRIES = [
  {
    id: 'NOCT-2026-DEMO1',
    submittedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'In Review',
    businessName: 'Solstice Artisan Bakery',
    businessType: 'Restaurant or Cafe',
    businessTypeOther: '',
    hasLogo: 'Yes',
    logoFileName: 'solstice_logo.svg',
    brandColors: '#E29578, #006D77, #83C5BE',
    numberOfPages: '4–5',
    servicesOrProducts: 'Organic sourdough breads, artisanal pastries, catering menus, and seasonal baking workshops.',
    contactNumber: '+1 (555) 234-5678',
    whatsappNumber: '+1 (555) 234-5678',
    address: '42 Baker Street, Portland, OR',
    googleMapsLocation: 'https://maps.google.com/?q=Portland+Bakery',
    socialMediaLinks: ['https://instagram.com/solsticebakery', 'https://facebook.com/solsticebakery'],
    needOnlineBooking: 'Yes',
    wantAnimations: 'Yes',
    wantMovingBackground: 'No',
    wantMouseEffects: 'You decide',
    mainColors: 'Warm terracotta, cream white, and sage green accents',
    termsAccepted: true,
    storageLocation: 'Local Agency Storage (Demo Sample)'
  }
];

export const storageService = {
  // ---- ENVIRONMENT & BACKEND INITIALIZATION ----

  /**
   * Helper to ensure Supabase URL is always the clean base origin (e.g. https://xyz.supabase.co)
   * Strips accidental /rest/v1/ or trailing slashes.
   */
  _normalizeSupabaseUrl(rawUrl) {
    if (!rawUrl) return '';
    try {
      return new URL(rawUrl.trim()).origin;
    } catch (_) {
      return rawUrl.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
    }
  },

  /**
   * Initializes backend settings from server /api/config if available.
   * Ensures .env values take priority and are cleanly normalized.
   */
  async initBackendConfig() {
    try {
      const current = this.getBackendSettings();
      const res = await fetch('/api/config');
      if (res.ok) {
        const config = await res.json();
        if (config.supabaseUrl && config.supabaseAnonKey) {
          const normalizedUrl = this._normalizeSupabaseUrl(config.supabaseUrl);
          if (current.supabaseUrl !== normalizedUrl || current.supabaseAnonKey !== config.supabaseAnonKey) {
            this.saveBackendSettings({
              supabaseUrl: normalizedUrl,
              supabaseAnonKey: config.supabaseAnonKey,
              webhookUrl: current.webhookUrl || ''
            });
          }
        }
      }
    } catch (_) {
      // Running statically without server.js; safe to proceed with localStorage settings
    }
  },

  // ---- FORM DRAFT PERSISTENCE ----

  /**
   * Save current form progress to local storage
   */
  saveDraft(formData) {
    try {
      const sanitized = { ...formData };
      // Omit heavy file binary from draft to stay well within localStorage limits
      if (sanitized.logoFile) {
        sanitized.logoFile = {
          name: sanitized.logoFile.name,
          size: sanitized.logoFile.size,
          type: sanitized.logoFile.type
        };
      }
      localStorage.setItem(DRAFT_KEY, JSON.stringify(sanitized));
      return true;
    } catch (e) {
      console.warn('Unable to save form draft to localStorage:', e);
      return false;
    }
  },

  /**
   * Retrieve saved form draft
   */
  getDraft() {
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      return draft ? JSON.parse(draft) : null;
    } catch (e) {
      console.warn('Error reading form draft:', e);
      return null;
    }
  },

  /**
   * Clear saved form draft upon successful submission
   */
  clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (e) {
      console.warn('Error clearing draft:', e);
    }
  },

  // ---- SUBMISSIONS REPOSITORY ----

  /**
   * Submit a completed 16-question project request
   * @param {Object} data - All 16 answers + metadata
   */
  async submitProjectRequest(data) {
    // Generate unique project reference number
    const year = new Date().getFullYear();
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const referenceId = `NOCT-${year}-${randomSuffix}`;
    const timestamp = new Date().toISOString();

    const record = {
      id: referenceId,
      submittedAt: timestamp,
      status: 'New', // Statuses: New, Contacted, In Review, Quoted, Won, Closed

      // Section A — Business Information
      businessName: data.businessName?.trim() || '',
      businessType: data.businessType || '',
      businessTypeOther: data.businessTypeOther?.trim() || '',
      servicesOrProducts: data.servicesOrProducts?.trim() || 'Not Provided',
      numberOfPages: data.numberOfPages || 'You decide',

      // Section B — Branding
      hasLogo: data.hasLogo || 'You decide',
      logoFileName: data.logoFile?.name || (data.hasLogo === 'Yes' ? 'Provided / Pending Upload' : 'None'),
      logoFilePreview: data.logoPreviewUrl || '',
      brandColors: data.brandColors?.trim() || 'You decide',
      mainColors: data.mainColors?.trim() || 'You decide',

      // Section C — Contact & Online Presence
      contactNumber: data.contactNumber?.trim() || 'Not Provided',
      whatsappNumber: data.whatsappNumber?.trim() || 'Not Provided',
      address: data.address?.trim() || 'Not Provided',
      googleMapsLocation: data.googleMapsLocation?.trim() || 'Not Provided',
      socialMediaLinks: Array.isArray(data.socialMediaLinks) ? data.socialMediaLinks.filter(Boolean) : [],

      // Section D — Website Features
      needOnlineBooking: data.needOnlineBooking || 'You decide',
      wantAnimations: data.wantAnimations || 'You decide',
      wantMovingBackground: data.wantMovingBackground || 'You decide',
      wantMouseEffects: data.wantMouseEffects || 'You decide',

      // Legal
      termsAccepted: Boolean(data.termsAccepted),
      storageLocation: 'Local Agency Storage'
    };

    // 1. Check for backend configuration (Supabase / Webhook)
    const backendConfig = this.getBackendSettings();
    let cloudSynced = false;
    let offlineQueued = false;

    if (backendConfig.supabaseUrl && backendConfig.supabaseAnonKey) {
      try {
        await this._sendToSupabase(backendConfig, record);
        record.storageLocation = 'Supabase Cloud Database';
        cloudSynced = true;
      } catch (err) {
        console.warn('Supabase submission encountered network error. Storing locally and queueing for retry:', err);
        record.storageLocation = 'Local Agency Storage (Pending Cloud Sync)';
        this._queueOfflineSubmission(record);
        offlineQueued = true;
      }
    } else if (backendConfig.webhookUrl) {
      try {
        await this._sendToWebhook(backendConfig.webhookUrl, record);
        record.storageLocation = 'Webhook Dispatched + Local Storage';
      } catch (err) {
        console.error('Webhook notification failed:', err);
      }
    }

    // 2. Always persist into local inquiries store as a dependable agency backup
    const existing = this.getAllInquiries();
    existing.unshift(record);
    this._saveAllInquiries(existing);

    // 3. Clear form draft
    this.clearDraft();

    return {
      success: true,
      id: record.id,
      timestamp: record.submittedAt,
      storageMode: record.storageLocation,
      cloudSynced,
      offlineQueued,
      summary: record
    };
  },

  /**
   * Maps client record to Supabase public.project_requests schema
   */
  _mapToSupabasePayload(record) {
    return {
      id: record.id,
      status: record.status || 'New',
      business_name: record.businessName,
      business_type: record.businessType,
      business_type_other: record.businessTypeOther || '',
      services_or_products: record.servicesOrProducts || '',
      number_of_pages: record.numberOfPages || 'You decide',
      has_logo: record.hasLogo || 'Need Help',
      logo_file_name: record.logoFileName || '',
      logo_preview_url: record.logoFilePreview || '',
      brand_colors: record.brandColors || '',
      main_colors: record.mainColors || '',
      contact_number: record.contactNumber || '',
      whatsapp_number: record.whatsappNumber || '',
      address: record.address || '',
      google_maps_location: record.googleMapsLocation || '',
      social_media_links: record.socialMediaLinks || [],
      need_online_booking: record.needOnlineBooking || 'No',
      want_animations: record.wantAnimations || 'Yes',
      want_moving_background: record.wantMovingBackground || 'No',
      want_mouse_effects: record.wantMouseEffects || 'You decide',
      terms_accepted: record.termsAccepted
    };
  },

  /**
   * Maps Supabase database row to client model
   */
  _mapFromSupabaseRow(row) {
    return {
      id: row.id,
      submittedAt: row.created_at,
      status: row.status,
      businessName: row.business_name,
      businessType: row.business_type,
      businessTypeOther: row.business_type_other,
      servicesOrProducts: row.services_or_products,
      numberOfPages: row.number_of_pages,
      hasLogo: row.has_logo,
      logoFileName: row.logo_file_name,
      logoFilePreview: row.logo_preview_url,
      brandColors: row.brand_colors,
      mainColors: row.main_colors,
      contactNumber: row.contact_number,
      whatsappNumber: row.whatsapp_number,
      address: row.address,
      googleMapsLocation: row.google_maps_location,
      socialMediaLinks: Array.isArray(row.social_media_links) ? row.social_media_links : [],
      needOnlineBooking: row.need_online_booking,
      wantAnimations: row.want_animations,
      wantMovingBackground: row.want_moving_background,
      wantMouseEffects: row.want_mouse_effects,
      termsAccepted: row.terms_accepted,
      storageLocation: 'Supabase Cloud Database'
    };
  },

  /**
   * Internal Supabase insert helper using public anon key
   */
  async _sendToSupabase(config, record) {
    const payload = this._mapToSupabasePayload(record);
    const baseUrl = this._normalizeSupabaseUrl(config.supabaseUrl);
    const endpoint = `${baseUrl}/rest/v1/project_requests`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': config.supabaseAnonKey,
        'Authorization': `Bearer ${config.supabaseAnonKey}`,
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Supabase API responded with ${response.status}: ${errorText}`);
    }

    return await response.json();
  },

  // ---- OFFLINE QUEUE & RETRY ----

  _queueOfflineSubmission(record) {
    try {
      const queue = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
      queue.push(record);
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));

      // Register auto-retry listener when internet returns
      window.addEventListener('online', () => this.syncOfflineQueue(), { once: true });
    } catch (e) {
      console.warn('Error queueing offline submission:', e);
    }
  },

  async syncOfflineQueue() {
    try {
      const queue = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
      if (!queue.length) return;

      const config = this.getBackendSettings();
      if (!config.supabaseUrl || !config.supabaseAnonKey) return;

      const remaining = [];
      for (const record of queue) {
        try {
          await this._sendToSupabase(config, record);
        } catch (_) {
          remaining.push(record);
        }
      }

      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
      if (remaining.length === 0) {
        console.log('All queued offline submissions successfully synced to Supabase.');
      }
    } catch (e) {
      console.warn('Offline sync failed:', e);
    }
  },

  // ---- ADMIN AUTHENTICATION (SUPABASE AUTH) ----

  /**
   * Authenticate administrator using Supabase Auth
   */
  async adminLogin(email, password) {
    const config = this.getBackendSettings();
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      throw new Error('Supabase URL and Anon Key are not yet configured.');
    }

    const baseUrl = this._normalizeSupabaseUrl(config.supabaseUrl);
    const endpoint = `${baseUrl}/auth/v1/token?grant_type=password`;
    const cleanEmail = (email || '').trim().toLowerCase();

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': config.supabaseAnonKey
      },
      body: JSON.stringify({ email: cleanEmail, password })
    });

    const data = await response.json();
    if (!response.ok) {
      const rawError = data.error_description || data.message || data.msg || data.error;
      if (rawError === 'Invalid login credentials') {
        throw new Error('Invalid login credentials. In Supabase, newly created users must be confirmed before login. In your Supabase Dashboard > Authentication > Users, check if your user says "Waiting for verification" and click the three dots (...) > "Confirm email" (or toggle "Auto Confirm User" ON when creating the user).');
      }
      throw new Error(rawError || 'Invalid administrator credentials');
    }

    const session = {
      accessToken: data.access_token,
      expiresAt: Date.now() + (data.expires_in * 1000),
      user: {
        id: data.user?.id,
        email: data.user?.email,
        role: data.user?.role
      }
    };

    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    return session;
  },

  getAdminSession() {
    try {
      const raw = sessionStorage.getItem(AUTH_SESSION_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (session.expiresAt && Date.now() > session.expiresAt) {
        this.adminLogout();
        return null;
      }
      return session;
    } catch (_) {
      return null;
    }
  },

  adminLogout() {
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch (_) {}
  },

  /**
   * Fetch inquiries from Supabase using authenticated administrator token.
   * If RLS is enabled, anonymous users receive an empty array or 401.
   * Authenticated administrators receive all customer submissions.
   */
  async fetchSupabaseInquiries() {
    const config = this.getBackendSettings();
    const session = this.getAdminSession();

    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      return this.getAllInquiries(); // fallback to local
    }

    const token = session?.accessToken || config.supabaseAnonKey;
    const baseUrl = this._normalizeSupabaseUrl(config.supabaseUrl);
    const endpoint = `${baseUrl}/rest/v1/project_requests?select=*&order=created_at.desc`;

    const response = await fetch(endpoint, {
      headers: {
        'apikey': config.supabaseAnonKey,
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch inquiries from Supabase: ${response.status} ${response.statusText}`);
    }

    const rows = await response.json();
    return rows.map(r => this._mapFromSupabaseRow(r));
  },

  /**
   * Update status in Supabase (authenticated)
   */
  async updateSupabaseInquiryStatus(id, newStatus) {
    const config = this.getBackendSettings();
    const session = this.getAdminSession();

    // Update local cache as well
    this.updateInquiryStatus(id, newStatus);

    if (!config.supabaseUrl || !config.supabaseAnonKey || !session?.accessToken) {
      return true;
    }

    const baseUrl = this._normalizeSupabaseUrl(config.supabaseUrl);
    const endpoint = `${baseUrl}/rest/v1/project_requests?id=eq.${encodeURIComponent(id)}`;
    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'apikey': config.supabaseAnonKey,
        'Authorization': `Bearer ${session.accessToken}`,
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({ status: newStatus })
    });

    return response.ok;
  },

  /**
   * Delete inquiry from Supabase (authenticated)
   */
  async deleteSupabaseInquiry(id) {
    const config = this.getBackendSettings();
    const session = this.getAdminSession();

    this.deleteInquiry(id);

    if (!config.supabaseUrl || !config.supabaseAnonKey || !session?.accessToken) {
      return true;
    }

    const baseUrl = this._normalizeSupabaseUrl(config.supabaseUrl);
    const endpoint = `${baseUrl}/rest/v1/project_requests?id=eq.${encodeURIComponent(id)}`;
    const response = await fetch(endpoint, {
      method: 'DELETE',
      headers: {
        'apikey': config.supabaseAnonKey,
        'Authorization': `Bearer ${session.accessToken}`
      }
    });

    return response.ok;
  },

  // ---- LOCAL INQUIRIES REPOSITORY (FALLBACK / CACHE) ----

  getAllInquiries() {
    try {
      const raw = localStorage.getItem(INQUIRIES_KEY);
      if (!raw) {
        this._saveAllInquiries(INITIAL_DEMO_INQUIRIES);
        return [...INITIAL_DEMO_INQUIRIES];
      }
      return JSON.parse(raw);
    } catch (e) {
      console.warn('Error reading inquiries:', e);
      return [];
    }
  },

  _saveAllInquiries(inquiries) {
    try {
      localStorage.setItem(INQUIRIES_KEY, JSON.stringify(inquiries));
    } catch (e) {
      console.error('Failed to save inquiries to localStorage:', e);
    }
  },

  updateInquiryStatus(id, newStatus) {
    const list = this.getAllInquiries();
    const index = list.findIndex(item => item.id === id);
    if (index !== -1) {
      list[index].status = newStatus;
      list[index].updatedAt = new Date().toISOString();
      this._saveAllInquiries(list);
      return true;
    }
    return false;
  },

  deleteInquiry(id) {
    const list = this.getAllInquiries();
    const filtered = list.filter(item => item.id !== id);
    this._saveAllInquiries(filtered);
    return true;
  },

  // ---- BACKEND CONFIGURATION MANAGEMENT ----

  getBackendSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? JSON.parse(raw) : {
        mode: 'local',
        supabaseUrl: '',
        supabaseAnonKey: '',
        webhookUrl: ''
      };
    } catch (e) {
      return { mode: 'local', supabaseUrl: '', supabaseAnonKey: '', webhookUrl: '' };
    }
  },

  saveBackendSettings(settings) {
    try {
      const sanitized = { ...settings };
      if (sanitized.supabaseUrl) {
        sanitized.supabaseUrl = this._normalizeSupabaseUrl(sanitized.supabaseUrl);
      }
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(sanitized));
      return true;
    } catch (e) {
      return false;
    }
  },

  checkBackendStatus() {
    const settings = this.getBackendSettings();
    if (settings.supabaseUrl && settings.supabaseAnonKey) {
      try {
        const hostname = new URL(settings.supabaseUrl).hostname;
        return {
          configured: true,
          mode: 'supabase',
          label: 'Supabase Cloud Database Connected',
          details: `Connected to ${hostname}`
        };
      } catch (_) {
        return {
          configured: true,
          mode: 'supabase',
          label: 'Supabase Cloud Database Configured',
          details: 'Connected to Supabase project'
        };
      }
    }
    if (settings.webhookUrl) {
      return {
        configured: true,
        mode: 'webhook',
        label: 'Webhook Dispatcher Connected',
        details: 'Requests forwarded to external webhook endpoint'
      };
    }
    return {
      configured: false,
      mode: 'local',
      label: 'Local Agency Storage (Active)',
      details: 'Submissions are safely preserved in browser database. Configure Supabase in /admin or .env to sync to cloud.'
    };
  },

  // ---- WEBHOOK HELPER ----

  async _sendToWebhook(webhookUrl, payload) {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return response.ok;
  },

  // ---- EXPORT UTILITIES ----

  exportAsJSON(inquiriesList = null) {
    const data = inquiriesList || this.getAllInquiries();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noct_websites_inquiries_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  exportAsCSV(inquiriesList = null) {
    const data = inquiriesList || this.getAllInquiries();
    if (!data.length) return;

    const headers = [
      'Reference ID', 'Submitted Date', 'Status', 'Business Name', 'Business Type',
      'Services or Products', 'Pages', 'Has Logo', 'Brand Colors', 'Main Colors',
      'Contact Number', 'WhatsApp Number', 'Address', 'Google Maps Location',
      'Social Links', 'Online Booking', 'Animations', 'Moving Background', 'Mouse Effects'
    ];

    const rows = data.map(item => [
      item.id,
      item.submittedAt,
      item.status,
      `"${(item.businessName || '').replace(/"/g, '""')}"`,
      `"${(item.businessType || '').replace(/"/g, '""')}"`,
      `"${(item.servicesOrProducts || '').replace(/"/g, '""')}"`,
      `"${item.numberOfPages || ''}"`,
      `"${item.hasLogo || ''}"`,
      `"${(item.brandColors || '').replace(/"/g, '""')}"`,
      `"${(item.mainColors || '').replace(/"/g, '""')}"`,
      `"${item.contactNumber || ''}"`,
      `"${item.whatsappNumber || ''}"`,
      `"${(item.address || '').replace(/"/g, '""')}"`,
      `"${(item.googleMapsLocation || '').replace(/"/g, '""')}"`,
      `"${(item.socialMediaLinks || []).join('; ')}"`,
      `"${item.needOnlineBooking || ''}"`,
      `"${item.wantAnimations || ''}"`,
      `"${item.wantMovingBackground || ''}"`,
      `"${item.wantMouseEffects || ''}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noct_websites_inquiries_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
};

// Initialize backend settings on module load
storageService.initBackendConfig();
