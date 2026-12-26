/**
 * NOCT WEBSITES - 16-Question Project Request Form Controller
 * 
 * Manages the multi-step form wizard, validation, local draft persistence,
 * dynamic social media repeater, file upload validation, review screen,
 * mandatory terms acceptance, and submission persistence.
 */

import { storageService } from './storage.js';

export function initProjectForm() {
  const formEl = document.getElementById('project-request-form');
  if (!formEl) return;

  let currentStep = 1;
  const totalSteps = 5; // 4 input sections + 1 review/submit step

  // Form State Model (Preserves all 16 questions strictly)
  const formData = {
    // Section A - Business Information
    businessName: '',
    businessType: '',
    businessTypeOther: '',
    servicesOrProducts: '',
    numberOfPages: '1–3',

    // Section B - Branding
    hasLogo: 'Need Help',
    logoFile: null,
    logoPreviewUrl: null,
    brandColors: '#2563EB',
    mainColors: '#080B12, #2563EB',

    // Section C - Contact & Online Presence
    contactNumber: '',
    whatsappNumber: '',
    address: '',
    googleMapsLocation: '',
    socialMediaLinks: [],

    // Section D - Website Features
    needOnlineBooking: 'No',
    wantAnimations: 'Yes',
    wantMovingBackground: 'No',
    wantMouseEffects: 'You decide',

    // Section E - Review & Confirmation
    termsAccepted: false
  };

  // Restore saved draft if available
  restoreDraft(formData);

  // Initialize Elements
  setupStepNavigation(currentStep, totalSteps, formData);
  setupFieldListeners(formData);
  setupLogoUpload(formData);
  setupSocialMediaRepeater(formData);
  setupFormSubmission(formData);
}

/**
 * Restore draft values from storageService
 */
function restoreDraft(formData) {
  const draft = storageService.getDraft();
  if (!draft) return;

  Object.assign(formData, draft);

  // Populate input fields
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.value = val;
  };

  setVal('field-business-name', formData.businessName);
  setVal('field-business-type', formData.businessType);
  setVal('field-business-type-other', formData.businessTypeOther);
  setVal('field-services-products', formData.servicesOrProducts);
  setVal('field-contact-number', formData.contactNumber);
  setVal('field-whatsapp-number', formData.whatsappNumber);
  setVal('field-address', formData.address);
  setVal('field-maps-location', formData.googleMapsLocation);
  setVal('field-brand-colors', formData.brandColors);
  setVal('field-main-colors', formData.mainColors);

  // Handle radio pill inputs
  const checkRadio = (name, value) => {
    if (!value) return;
    const input = document.querySelector(`input[name="${name}"][value="${value}"]`);
    if (input) input.checked = true;
  };

  checkRadio('numberOfPages', formData.numberOfPages);
  checkRadio('hasLogo', formData.hasLogo);
  checkRadio('needOnlineBooking', formData.needOnlineBooking);
  checkRadio('wantAnimations', formData.wantAnimations);
  checkRadio('wantMovingBackground', formData.wantMovingBackground);
  checkRadio('wantMouseEffects', formData.wantMouseEffects);

  // Handle Other business type visibility
  if (formData.businessType === 'Other') {
    const otherBox = document.getElementById('business-type-other-group');
    if (otherBox) otherBox.style.display = 'block';
  }
}

/**
 * Step navigation controls and indicators
 */
function setupStepNavigation(currentStep, totalSteps, formData) {
  const nextBtn = document.getElementById('step-next-btn');
  const prevBtn = document.getElementById('step-prev-btn');
  const submitBtn = document.getElementById('step-submit-btn');
  const clearDraftBtn = document.getElementById('clear-draft-btn');

  const updateStepUI = (step) => {
    // Update active class on steps
    for (let i = 1; i <= totalSteps; i++) {
      const stepEl = document.getElementById(`form-step-${i}`);
      const indicator = document.getElementById(`step-indicator-${i}`);
      
      if (stepEl) {
        stepEl.classList.toggle('active', i === step);
      }
      if (indicator) {
        indicator.classList.toggle('active', i === step);
        indicator.classList.toggle('completed', i < step);
      }
    }

    // Update progress bar percentage
    const progressFill = document.getElementById('stepper-progress-fill');
    if (progressFill) {
      const percentage = ((step - 1) / (totalSteps - 1)) * 100;
      progressFill.style.width = `${percentage}%`;
    }

    // Button states
    if (prevBtn) {
      prevBtn.style.visibility = step === 1 ? 'hidden' : 'visible';
    }
    if (nextBtn) {
      nextBtn.style.display = step === totalSteps ? 'none' : 'inline-flex';
    }
    if (submitBtn) {
      submitBtn.style.display = step === totalSteps ? 'inline-flex' : 'none';
    }

    // If reaching review step, render the review summary table
    if (step === totalSteps) {
      renderReviewSummary(formData);
    }

    // Scroll smoothly to top of form card
    const card = document.querySelector('.form-wizard-card');
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  nextBtn?.addEventListener('click', () => {
    if (validateStep(currentStep, formData)) {
      currentStep++;
      storageService.saveDraft(formData);
      updateStepUI(currentStep);
    }
  });

  prevBtn?.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      updateStepUI(currentStep);
    }
  });

  clearDraftBtn?.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all answers and clear the draft?')) {
      storageService.clearDraft();
      window.location.reload();
    }
  });

  // Allow clicking on previous completed step indicators
  for (let i = 1; i <= totalSteps; i++) {
    const indicator = document.getElementById(`step-indicator-${i}`);
    indicator?.addEventListener('click', () => {
      // Allow jumping backwards anytime, or jumping forwards if validated
      if (i < currentStep) {
        currentStep = i;
        updateStepUI(currentStep);
      } else if (i > currentStep) {
        let canJump = true;
        for (let s = currentStep; s < i; s++) {
          if (!validateStep(s, formData)) {
            canJump = false;
            break;
          }
        }
        if (canJump) {
          currentStep = i;
          updateStepUI(currentStep);
        }
      }
    });
  }

  // Setup Edit Section buttons from Review Screen
  window.jumpToStep = (stepNumber) => {
    currentStep = stepNumber;
    updateStepUI(currentStep);
  };

  updateStepUI(currentStep);
}

/**
 * Step validation logic
 */
function validateStep(step, formData) {
  let isValid = true;
  clearStepErrors();

  if (step === 1) {
    // Section A: Business Information
    // 1. Business Name (Required)
    const nameEl = document.getElementById('field-business-name');
    const nameVal = nameEl?.value.trim() || '';
    if (!nameVal) {
      showError('group-business-name', 'Please enter your business or project name.');
      isValid = false;
    } else {
      formData.businessName = nameVal;
    }

    // 2. Business Type (Required)
    const typeEl = document.getElementById('field-business-type');
    const typeVal = typeEl?.value || '';
    if (!typeVal) {
      showError('group-business-type', 'Please select a business category.');
      isValid = false;
    } else {
      formData.businessType = typeVal;
    }

    if (typeVal === 'Other') {
      const otherEl = document.getElementById('field-business-type-other');
      formData.businessTypeOther = otherEl?.value.trim() || '';
    }

    // 6. Services or Products (Optional but saved)
    const servicesEl = document.getElementById('field-services-products');
    formData.servicesOrProducts = servicesEl?.value.trim() || '';

    // 5. Number of Pages
    const pagesChecked = document.querySelector('input[name="numberOfPages"]:checked');
    formData.numberOfPages = pagesChecked?.value || '1–3';
  }

  if (step === 2) {
    // Section B: Branding
    // 3. Logo
    const logoChecked = document.querySelector('input[name="hasLogo"]:checked');
    formData.hasLogo = logoChecked?.value || 'Need Help';

    // 4. Brand Colors
    const brandColorEl = document.getElementById('field-brand-colors');
    formData.brandColors = brandColorEl?.value.trim() || 'You decide';

    // 16. Main Colors
    const mainColorEl = document.getElementById('field-main-colors');
    formData.mainColors = mainColorEl?.value.trim() || 'You decide';
  }

  if (step === 3) {
    // Section C: Contact & Online Presence
    // 7. Contact Number
    const contactEl = document.getElementById('field-contact-number');
    formData.contactNumber = contactEl?.value.trim() || '';

    // 8. WhatsApp Number
    const waEl = document.getElementById('field-whatsapp-number');
    formData.whatsappNumber = waEl?.value.trim() || '';

    // Ensure at least one contact method is provided so we can reach the client
    if (!formData.contactNumber && !formData.whatsappNumber) {
      showError('group-contact-number', 'Please provide at least a Contact Number or WhatsApp Number so we can reach you.');
      isValid = false;
    }

    // 9. Address (Optional)
    const addrEl = document.getElementById('field-address');
    formData.address = addrEl?.value.trim() || '';

    // 10. Google Maps Location (Optional, validate format if provided)
    const mapsEl = document.getElementById('field-maps-location');
    const mapsVal = mapsEl?.value.trim() || '';
    if (mapsVal && !isValidUrl(mapsVal)) {
      showError('group-maps-location', 'Please enter a valid URL (starting with http:// or https://) or leave this field blank.');
      isValid = false;
    } else {
      formData.googleMapsLocation = mapsVal;
    }

    // 11. Social Media Links
    formData.socialMediaLinks = collectSocialLinks();
  }

  if (step === 4) {
    // Section D: Website Features
    // 12. Online Booking
    const bookingChecked = document.querySelector('input[name="needOnlineBooking"]:checked');
    formData.needOnlineBooking = bookingChecked?.value || 'No';

    // 13. Animations
    const animChecked = document.querySelector('input[name="wantAnimations"]:checked');
    formData.wantAnimations = animChecked?.value || 'Yes';

    // 14. Moving Background
    const bgChecked = document.querySelector('input[name="wantMovingBackground"]:checked');
    formData.wantMovingBackground = bgChecked?.value || 'No';

    // 15. Mouse Effects
    const mouseChecked = document.querySelector('input[name="wantMouseEffects"]:checked');
    formData.wantMouseEffects = mouseChecked?.value || 'You decide';
  }

  return isValid;
}

function showError(groupId, message) {
  const group = document.getElementById(groupId);
  if (!group) return;
  group.classList.add('has-error');
  const errorMsgEl = group.querySelector('.form-error-msg');
  if (errorMsgEl) {
    errorMsgEl.textContent = message;
    errorMsgEl.style.display = 'block';
  }
}

function clearStepErrors() {
  document.querySelectorAll('.form-group.has-error').forEach(g => {
    g.classList.remove('has-error');
    const msg = g.querySelector('.form-error-msg');
    if (msg) msg.style.display = 'none';
  });
}

function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

/**
 * Setup field change listeners for real-time draft saving
 */
function setupFieldListeners(formData) {
  // Business type dropdown "Other" toggle
  const typeSelect = document.getElementById('field-business-type');
  const otherGroup = document.getElementById('business-type-other-group');
  typeSelect?.addEventListener('change', (e) => {
    if (otherGroup) {
      otherGroup.style.display = e.target.value === 'Other' ? 'block' : 'none';
    }
    formData.businessType = e.target.value;
    storageService.saveDraft(formData);
  });

  // "Same as Contact Number" button for WhatsApp
  const sameBtn = document.getElementById('btn-same-as-contact');
  sameBtn?.addEventListener('click', () => {
    const contactVal = document.getElementById('field-contact-number')?.value || '';
    const waEl = document.getElementById('field-whatsapp-number');
    if (waEl) {
      waEl.value = contactVal;
      formData.whatsappNumber = contactVal;
      storageService.saveDraft(formData);
    }
  });

  // Sync inputs on change
  document.querySelectorAll('.form-control, .form-textarea').forEach(input => {
    input.addEventListener('input', () => {
      // Clear error state on type
      const group = input.closest('.form-group');
      if (group?.classList.contains('has-error')) {
        group.classList.remove('has-error');
        const msg = group.querySelector('.form-error-msg');
        if (msg) msg.style.display = 'none';
      }
    });
  });

  // Color picker sync
  const brandPicker = document.getElementById('picker-brand-colors');
  const brandInput = document.getElementById('field-brand-colors');
  brandPicker?.addEventListener('input', (e) => {
    if (brandInput) brandInput.value = e.target.value;
    formData.brandColors = e.target.value;
    storageService.saveDraft(formData);
  });

  const mainPicker = document.getElementById('picker-main-colors');
  const mainInput = document.getElementById('field-main-colors');
  mainPicker?.addEventListener('input', (e) => {
    if (mainInput) mainInput.value = e.target.value;
    formData.mainColors = e.target.value;
    storageService.saveDraft(formData);
  });
}

/**
 * Setup Logo Drag & Drop with Validation
 */
function setupLogoUpload(formData) {
  const dropzone = document.getElementById('logo-dropzone');
  const fileInput = document.getElementById('field-logo-file');
  const previewBox = document.getElementById('logo-preview-box');
  const previewThumb = document.getElementById('logo-preview-thumb');
  const previewName = document.getElementById('logo-preview-name');
  const previewSize = document.getElementById('logo-preview-size');
  const removeBtn = document.getElementById('logo-remove-btn');
  const uploadGroup = document.getElementById('logo-upload-group');

  // Toggle dropzone visibility based on "Yes" choice
  const updateLogoUploadVisibility = () => {
    const hasLogoVal = document.querySelector('input[name="hasLogo"]:checked')?.value;
    if (uploadGroup) {
      uploadGroup.style.display = hasLogoVal === 'Yes' ? 'block' : 'none';
    }
  };

  document.querySelectorAll('input[name="hasLogo"]').forEach(radio => {
    radio.addEventListener('change', updateLogoUploadVisibility);
  });
  updateLogoUploadVisibility();

  if (!fileInput || !dropzone) return;

  const handleFile = (file) => {
    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image file (PNG, JPG, SVG, or WebP).');
      return;
    }

    // Validate size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      alert('The selected file exceeds the 5MB limit. Please choose a smaller image.');
      return;
    }

    formData.logoFile = file;

    // Generate local preview URL
    const reader = new FileReader();
    reader.onload = (e) => {
      formData.logoPreviewUrl = e.target.result;
      if (previewThumb) previewThumb.src = e.target.result;
      if (previewName) previewName.textContent = file.name;
      if (previewSize) previewSize.textContent = `${(file.size / 1024).toFixed(1)} KB`;
      if (previewBox) previewBox.style.display = 'flex';
      storageService.saveDraft(formData);
    };
    reader.readAsDataURL(file);
  };

  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  });

  removeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    formData.logoFile = null;
    formData.logoPreviewUrl = null;
    fileInput.value = '';
    if (previewBox) previewBox.style.display = 'none';
    storageService.saveDraft(formData);
  });
}

/**
 * Dynamic Social Media Links Repeater
 */
function setupSocialMediaRepeater(formData) {
  const container = document.getElementById('social-repeater-container');
  const addBtn = document.getElementById('add-social-btn');
  if (!container || !addBtn) return;

  const renderRow = (platform = 'Instagram', url = '') => {
    const row = document.createElement('div');
    row.className = 'social-repeater-row';
    row.innerHTML = `
      <select class="form-select social-platform-select">
        <option value="Instagram" ${platform === 'Instagram' ? 'selected' : ''}>Instagram</option>
        <option value="Facebook" ${platform === 'Facebook' ? 'selected' : ''}>Facebook</option>
        <option value="LinkedIn" ${platform === 'LinkedIn' ? 'selected' : ''}>LinkedIn</option>
        <option value="YouTube" ${platform === 'YouTube' ? 'selected' : ''}>YouTube</option>
        <option value="X (Twitter)" ${platform === 'X (Twitter)' ? 'selected' : ''}>X / Twitter</option>
        <option value="Website / Other" ${platform === 'Website / Other' ? 'selected' : ''}>Other</option>
      </select>
      <input type="url" class="form-control social-url-input" placeholder="https://..." value="${url}">
      <button type="button" class="btn-icon-danger remove-social-btn" title="Remove Link" aria-label="Remove social link">
        &times;
      </button>
    `;

    const removeBtn = row.querySelector('.remove-social-btn');
    removeBtn.addEventListener('click', () => {
      row.remove();
      formData.socialMediaLinks = collectSocialLinks();
      storageService.saveDraft(formData);
    });

    const urlInput = row.querySelector('.social-url-input');
    urlInput.addEventListener('input', () => {
      formData.socialMediaLinks = collectSocialLinks();
      storageService.saveDraft(formData);
    });

    container.appendChild(row);
  };

  addBtn.addEventListener('click', () => {
    renderRow();
  });

  // Restore existing links from draft
  if (Array.isArray(formData.socialMediaLinks) && formData.socialMediaLinks.length > 0) {
    formData.socialMediaLinks.forEach(link => {
      renderRow('Website / Other', link);
    });
  } else {
    // Default initial row
    renderRow('Instagram', '');
  }
}

function collectSocialLinks() {
  const rows = document.querySelectorAll('.social-repeater-row');
  const links = [];
  rows.forEach(row => {
    const platform = row.querySelector('.social-platform-select')?.value;
    const url = row.querySelector('.social-url-input')?.value.trim();
    if (url) {
      links.push(`${platform}: ${url}`);
    }
  });
  return links;
}

/**
 * Render the Review Summary Screen (Section E)
 */
function renderReviewSummary(formData) {
  const mount = document.getElementById('review-summary-mount');
  if (!mount) return;

  const socialFormatted = formData.socialMediaLinks && formData.socialMediaLinks.length > 0
    ? formData.socialMediaLinks.join('<br>')
    : 'None Provided';

  mount.innerHTML = `
    <!-- SECTION A: Business Information -->
    <div class="review-summary-card">
      <div class="review-section-header">
        <span class="review-section-title">Section A — Business Information</span>
        <button type="button" class="review-edit-btn" onclick="jumpToStep(1)">Edit Section</button>
      </div>
      <table class="review-table">
        <tr><th>1. Business Name</th><td>${formData.businessName || '—'}</td></tr>
        <tr><th>2. Business Type</th><td>${formData.businessType}${formData.businessType === 'Other' && formData.businessTypeOther ? ` (${formData.businessTypeOther})` : ''}</td></tr>
        <tr><th>6. Services or Products</th><td>${formData.servicesOrProducts || 'None provided'}</td></tr>
        <tr><th>5. Number of Pages</th><td>${formData.numberOfPages}</td></tr>
      </table>
    </div>

    <!-- SECTION B: Branding -->
    <div class="review-summary-card">
      <div class="review-section-header">
        <span class="review-section-title">Section B — Branding</span>
        <button type="button" class="review-edit-btn" onclick="jumpToStep(2)">Edit Section</button>
      </div>
      <table class="review-table">
        <tr>
          <th>3. Existing Logo?</th>
          <td>
            ${formData.hasLogo}
            ${formData.logoFile ? `<br><small style="color: var(--color-primary-light);">Attached: ${formData.logoFile.name}</small>` : ''}
          </td>
        </tr>
        <tr><th>4. Brand Colors</th><td>${formData.brandColors}</td></tr>
        <tr><th>16. Main Colors</th><td>${formData.mainColors}</td></tr>
      </table>
    </div>

    <!-- SECTION C: Contact & Online Presence -->
    <div class="review-summary-card">
      <div class="review-section-header">
        <span class="review-section-title">Section C — Contact &amp; Online Presence</span>
        <button type="button" class="review-edit-btn" onclick="jumpToStep(3)">Edit Section</button>
      </div>
      <table class="review-table">
        <tr><th>7. Contact Number</th><td>${formData.contactNumber || 'Not provided'}</td></tr>
        <tr><th>8. WhatsApp Number</th><td>${formData.whatsappNumber || 'Not provided'}</td></tr>
        <tr><th>9. Address</th><td>${formData.address || 'Not provided'}</td></tr>
        <tr><th>10. Google Maps Location</th><td>${formData.googleMapsLocation || 'Not provided'}</td></tr>
        <tr><th>11. Social Media Links</th><td>${socialFormatted}</td></tr>
      </table>
    </div>

    <!-- SECTION D: Website Features -->
    <div class="review-summary-card">
      <div class="review-section-header">
        <span class="review-section-title">Section D — Website Features</span>
        <button type="button" class="review-edit-btn" onclick="jumpToStep(4)">Edit Section</button>
      </div>
      <table class="review-table">
        <tr><th>12. Online Booking</th><td>${formData.needOnlineBooking}</td></tr>
        <tr><th>13. Animations</th><td>${formData.wantAnimations}</td></tr>
        <tr><th>14. Moving Background</th><td>${formData.wantMovingBackground}</td></tr>
        <tr><th>15. Mouse Effects</th><td>${formData.wantMouseEffects}</td></tr>
      </table>
    </div>
  `;
}

/**
 * Final Submission Handler
 */
function setupFormSubmission(formData) {
  const formEl = document.getElementById('project-request-form');
  const submitBtn = document.getElementById('step-submit-btn');
  const termsCheckbox = document.getElementById('terms-agreement-checkbox');
  const termsError = document.getElementById('terms-agreement-error');

  formEl?.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Verify Terms Acceptance Checkbox (STRICT REQUIREMENT)
    if (!termsCheckbox?.checked) {
      if (termsError) {
        termsError.style.display = 'block';
        termsError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    } else {
      if (termsError) termsError.style.display = 'none';
      formData.termsAccepted = true;
    }

    // Disable submit button & show loading state to prevent double submissions
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="spin-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="animation: spin 1s linear infinite; margin-right: 0.5rem;">
          <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
          <path d="M12 2a10 10 0 0 1 10 10"></path>
        </svg>
        Saving Your Project Brief...
      `;
    }

    try {
      // Execute persistent submission via storageService
      const result = await storageService.submitProjectRequest(formData);

      if (result.success) {
        showSuccessScreen(result);
      } else {
        alert('There was an issue saving your project request. Please check your answers and try again.');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Project Request';
        }
      }
    } catch (err) {
      console.error('Submission error:', err);
      alert('An unexpected error occurred during submission. Please check your connection.');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Project Request';
      }
    }
  });
}

/**
 * Display Confirmed Success Screen
 */
function showSuccessScreen(result) {
  const wizardCard = document.querySelector('.form-wizard-card');
  if (!wizardCard) return;

  wizardCard.innerHTML = `
    <div class="form-success-card">
      <div class="success-icon-badge">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>

      <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">Project Request Received!</h2>
      <p style="color: var(--color-text-muted); max-width: 540px; margin: 0 auto 1.5rem auto;">
        Thank you for submitting your project requirements. We have safely recorded all 16 specifications for your website.
      </p>

      <div class="reference-pill">
        Reference ID: <strong>${result.id}</strong>
      </div>

      <div style="
        background: #090E1B;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-md);
        padding: 1.5rem;
        max-width: 580px;
        margin: 1.5rem auto 2rem auto;
        text-align: left;
      ">
        <h4 style="color: var(--color-text-main); font-size: 0.95rem; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.05em;">
          Submission Details &amp; Storage:
        </h4>
        <ul style="list-style: none; font-size: 0.9rem; color: var(--color-text-muted); display: flex; flex-direction: column; gap: 0.4rem;">
          <li><strong>Business:</strong> ${result.summary.businessName}</li>
          <li><strong>Category:</strong> ${result.summary.businessType}</li>
          <li><strong>Storage Target:</strong> <span style="color: ${result.cloudSynced ? 'var(--color-success)' : 'var(--color-primary-light)'};">${result.storageMode}</span></li>
          ${result.cloudSynced ? `<li><span class="badge badge-success">&#10003; Verified in Supabase Database</span></li>` : ''}
          ${result.offlineQueued ? `<li><span class="badge badge-warning">&#9888; Stored in Offline Queue &bull; Will sync to cloud automatically</span></li>` : ''}
          <li><strong>Timestamp:</strong> ${new Date(result.timestamp).toLocaleString()}</li>
        </ul>
      </div>

      <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
        <button type="button" class="btn btn-secondary" id="download-receipt-btn">
          Download Copy as JSON Receipt &darr;
        </button>
        <a href="index.html" class="btn btn-primary">
          Return to Homepage
        </a>
      </div>

      <div style="margin-top: 2rem;">
        <button type="button" class="btn btn-ghost" id="submit-another-btn" style="font-size: 0.85rem;">
          Submit Another Project Request
        </button>
      </div>
    </div>
  `;

  // Attach receipt download listener
  const downloadBtn = document.getElementById('download-receipt-btn');
  downloadBtn?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NOCT_Project_Request_${result.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Attach new submission listener
  const anotherBtn = document.getElementById('submit-another-btn');
  anotherBtn?.addEventListener('click', () => {
    window.location.reload();
  });

  wizardCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
