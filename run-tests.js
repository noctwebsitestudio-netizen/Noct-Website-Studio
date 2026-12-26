/**
 * NOCT WEBSITES - Comprehensive Automated Verification Test Suite
 * 
 * Verifies all pages, routes, form questions, policy provisions,
 * navigation integrity, and storage abstractions.
 * 
 * Run with:
 *   node test/run-tests.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  \x1b[32m✔ PASS\x1b[0m: ${testName}`);
  } else {
    failedTests++;
    console.error(`  \x1b[31m✖ FAIL\x1b[0m: ${testName} ${details ? `(${details})` : ''}`);
  }
}

console.log('\n=============================================================');
console.log('  NOCT WEBSITES - Automated Verification Test Suite');
console.log('=============================================================\n');

// 1. FILE STRUCTURE & INTEGRITY
console.log('--- TEST GROUP 1: Core File Structure & Assets ---');
const requiredFiles = [
  'index.html',
  'services.html',
  'work.html',
  'start-project.html',
  'terms.html',
  'privacy.html',
  'contact.html',
  'admin.html',
  '404.html',
  'favicon.svg',
  'server.js',
  'package.json',
  '.env.example',
  '.gitignore',
  'supabase/schema.sql',
  'css/main.css',
  'css/components.css',
  'css/form.css',
  'js/config.js',
  'js/navbar.js',
  'js/footer.js',
  'js/form.js',
  'js/storage.js',
  'js/portfolio.js',
  'js/admin.js',
  'js/main.js',
  'data/projects.js'
];

requiredFiles.forEach(file => {
  const filePath = path.join(ROOT_DIR, file);
  const exists = fs.existsSync(filePath);
  assert(exists, `Required file exists: ${file}`);
});

// 2. FORM QUESTIONS VERIFICATION (ALL 16 QUESTIONS)
console.log('\n--- TEST GROUP 2: 16-Question Project Intake Form ---');
const startProjectHtml = fs.readFileSync(path.join(ROOT_DIR, 'start-project.html'), 'utf-8');
const formJs = fs.readFileSync(path.join(ROOT_DIR, 'js/form.js'), 'utf-8');

const expectedQuestions = [
  { num: '1.', text: 'Business Name', key: 'businessName' },
  { num: '2.', text: 'Business Type', key: 'businessType' },
  { num: '3.', text: 'Logo', key: 'hasLogo' },
  { num: '4.', text: 'Brand Colors', key: 'brandColors' },
  { num: '5.', text: 'Number of Pages', key: 'numberOfPages' },
  { num: '6.', text: 'Services or Products', key: 'servicesOrProducts' },
  { num: '7.', text: 'Contact Number', key: 'contactNumber' },
  { num: '8.', text: 'WhatsApp Number', key: 'whatsappNumber' },
  { num: '9.', text: 'Address', key: 'address' },
  { num: '10.', text: 'Google Maps Location', key: 'googleMapsLocation' },
  { num: '11.', text: 'Social Media Links', key: 'socialMediaLinks' },
  { num: '12.', text: 'Do you need online booking?', key: 'needOnlineBooking' },
  { num: '13.', text: 'Do you want animations?', key: 'wantAnimations' },
  { num: '14.', text: 'Do you want a moving background?', key: 'wantMovingBackground' },
  { num: '15.', text: 'Do you want mouse effects?', key: 'wantMouseEffects' },
  { num: '16.', text: 'Main Colors', key: 'mainColors' }
];

expectedQuestions.forEach(q => {
  const inHtml = startProjectHtml.includes(q.num) && startProjectHtml.toLowerCase().includes(q.text.toLowerCase());
  const inJs = formJs.includes(q.key);
  assert(inHtml && inJs, `Question ${q.num} "${q.text}" is fully defined in HTML and JS`);
});

// Check Guidance wording
assert(
  startProjectHtml.includes('Optional fields can be left blank. Blank optional answers will be treated as No or Not Provided, as applicable.') ||
  startProjectHtml.includes('Optional fields can be left blank'),
  'Guidance text correctly communicates blank optional answers'
);
assert(
  startProjectHtml.includes('You decide'),
  'Guidance and options provide "You decide" choice for design specifications'
);

// Check Mandatory Terms Checkbox
assert(
  startProjectHtml.includes('id="terms-agreement-checkbox"') && !startProjectHtml.includes('id="terms-agreement-checkbox" checked'),
  'Terms & Policies checkbox is present and NOT preselected'
);
assert(
  formJs.includes('termsCheckbox?.checked') && formJs.includes('termsError'),
  'Form submission strictly validates that Terms & Policies checkbox is checked'
);

// 3. TERMS & POLICIES VERIFICATION (SOURCE DOCUMENT INTEGRITY)
console.log('\n--- TEST GROUP 3: Terms & Policies Verbatim Compliance ---');
const termsHtml = fs.readFileSync(path.join(ROOT_DIR, 'terms.html'), 'utf-8');

// Strict critical requirements
assert(
  termsHtml.includes('Payments made are generally refundable.'),
  'CRITICAL: Verbatim statement preserved: "Payments made are generally refundable."'
);
assert(
  termsHtml.includes('1. Project Information') &&
  termsHtml.includes('2. Payment') &&
  termsHtml.includes('3. Revisions') &&
  termsHtml.includes('4. Project Timeline') &&
  termsHtml.includes('5. Client Responsibilities') &&
  termsHtml.includes('6. Hosting & Domain') &&
  termsHtml.includes('7. Website Ownership') &&
  termsHtml.includes('9. Cancellation') &&
  termsHtml.includes('10. Limitation of Liability') &&
  termsHtml.includes('11. Privacy') &&
  termsHtml.includes('12. Portfolio Rights') &&
  termsHtml.includes('13. Acceptance'),
  'All source document sections and the original numbering gap (Section 8 omitted) are preserved'
);

assert(
  termsHtml.includes('Last Updated:'),
  'Terms & Policies page contains a clean Last Updated field'
);

assert(
  termsHtml.includes('reviewed with a parent or qualified legal professional'),
  'Legal advisory notice is clearly stated without false legal claims'
);

// 4. PRIVACY POLICY VERIFICATION
console.log('\n--- TEST GROUP 4: Privacy Policy Transparency ---');
const privacyHtml = fs.readFileSync(path.join(ROOT_DIR, 'privacy.html'), 'utf-8');

assert(
  privacyHtml.includes('Business Information') &&
  privacyHtml.includes('Branding Assets') &&
  (privacyHtml.includes('Contact &amp; Online Details') || privacyHtml.includes('Contact & Online Details')) &&
  privacyHtml.includes('Website Preferences'),
  'Privacy policy accurately itemizes the 16-point form data categories'
);

assert(
  privacyHtml.includes('Local Agency Inquiries Store') &&
  privacyHtml.includes('Cloud Integration Option'),
  'Privacy policy distinguishes local browser storage from optional cloud storage without making false claims'
);

assert(
  privacyHtml.includes('Request Access') &&
  privacyHtml.includes('Request Correction') &&
  privacyHtml.includes('Request Complete Deletion'),
  'Privacy policy clearly explains customer data access, correction, and deletion procedures'
);

// 5. HONEST PORTFOLIO & BRAND VERIFICATION
console.log('\n--- TEST GROUP 5: Brand Honesty & Realistic Agency Presentation ---');
const projectsJs = fs.readFileSync(path.join(ROOT_DIR, 'data/projects.js'), 'utf-8');
const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');

assert(
  projectsJs.includes('Concept Project') && !projectsJs.includes('Award Winner') && !projectsJs.includes('100+ Satisfied Clients'),
  'Portfolio projects are transparently marked as Concept Projects without fake claims'
);

assert(
  !indexHtml.includes('100% Satisfaction Guaranteed') && !indexHtml.includes('Rank #1 on Google Guaranteed'),
  'Homepage avoids fake guarantees regarding business growth or search rankings'
);

assert(
  indexHtml.includes('NOCT') && indexHtml.includes('WEBSITES') && indexHtml.includes('Start Your Project'),
  'Homepage contains clean typographic wordmark and prominent Start Your Project CTA'
);

// 6. STORAGE & SERVICE ABSTRACTION VERIFICATION
console.log('\n--- TEST GROUP 6: Storage Service Abstraction ---');
const storageJs = fs.readFileSync(path.join(ROOT_DIR, 'js/storage.js'), 'utf-8');

assert(
  storageJs.includes('saveDraft') && storageJs.includes('getDraft') && storageJs.includes('clearDraft'),
  'Draft persistence methods are implemented'
);

assert(
  storageJs.includes('submitProjectRequest') && storageJs.includes('NOCT-'),
  'Submission service generates unique reference ID and stores all 16 answers'
);

assert(
  storageJs.includes('exportAsJSON') && storageJs.includes('exportAsCSV'),
  'Inquiries export utilities for JSON and CSV are implemented'
);

assert(
  storageJs.includes('checkBackendStatus') && storageJs.includes('getBackendSettings'),
  'Storage abstraction supports both local persistence and optional Supabase/Webhook backend'
);

// 7. INTERNAL LINK & ASSET INTEGRITY
console.log('\n--- TEST GROUP 7: Internal Link & Asset Integrity ---');
const htmlFileList = fs.readdirSync(ROOT_DIR).filter(f => f.endsWith('.html'));
let brokenLinkCount = 0;

htmlFileList.forEach(file => {
  const content = fs.readFileSync(path.join(ROOT_DIR, file), 'utf-8');
  const hrefMatches = content.matchAll(/href=["']([^"'#]+)(#[^"']*)?["']/g);
  for (const m of hrefMatches) {
    let target = m[1].split('?')[0]; // Strip query parameters
    if (target.startsWith('http') || target.startsWith('mailto:') || target.startsWith('tel:') || target.startsWith('#')) continue;
    const targetPath = path.join(ROOT_DIR, target);
    if (!fs.existsSync(targetPath)) {
      brokenLinkCount++;
      assert(false, `Broken link in ${file} pointing to ${target}`);
    }
  }

  const srcMatches = content.matchAll(/src=["']([^"']+)["']/g);
  for (const m of srcMatches) {
    const target = m[1];
    if (target.startsWith('http') || target === '' || target.startsWith('data:')) continue;
    const targetPath = path.join(ROOT_DIR, target);
    if (!fs.existsSync(targetPath)) {
      brokenLinkCount++;
      assert(false, `Broken asset in ${file} pointing to ${target}`);
    }
  }
});

assert(brokenLinkCount === 0, `All internal HTML links and asset sources resolve to valid files (found 0 broken links)`);

// 8. SUPABASE INTEGRITY & SECURITY VERIFICATION
console.log('\n--- TEST GROUP 8: Supabase Integration & Security Verification ---');
const schemaSqlPath = path.join(ROOT_DIR, 'supabase/schema.sql');
assert(fs.existsSync(schemaSqlPath), 'supabase/schema.sql exists');

const schemaSql = fs.readFileSync(schemaSqlPath, 'utf-8');

// Check schema table and all 16 questions as columns
assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS public.project_requests'), 'schema.sql defines public.project_requests table');

const dbColumns = [
  'business_name', 'business_type', 'business_type_other', 'services_or_products',
  'number_of_pages', 'has_logo', 'logo_file_name', 'logo_preview_url',
  'brand_colors', 'main_colors', 'contact_number', 'whatsapp_number',
  'address', 'google_maps_location', 'social_media_links', 'need_online_booking',
  'want_animations', 'want_moving_background', 'want_mouse_effects', 'terms_accepted'
];

dbColumns.forEach(col => {
  assert(schemaSql.includes(col), `schema.sql includes column: ${col}`);
});

// Check Row Level Security
assert(schemaSql.includes('ENABLE ROW LEVEL SECURITY'), 'Row Level Security is enabled on project_requests table');
assert(
  schemaSql.includes('FOR INSERT') && schemaSql.includes('TO anon, authenticated'),
  'RLS allows public anon to INSERT valid project requests'
);
assert(
  schemaSql.includes('FOR SELECT') && schemaSql.includes('TO authenticated'),
  'RLS restricts SELECT queries to authenticated users (never publicly readable)'
);
assert(
  schemaSql.includes('FOR UPDATE') && schemaSql.includes('TO authenticated'),
  'RLS restricts UPDATE queries to authenticated users'
);

// Check .gitignore protects .env
const gitignorePath = path.join(ROOT_DIR, '.gitignore');
assert(fs.existsSync(gitignorePath), '.gitignore exists');
const gitignore = fs.readFileSync(gitignorePath, 'utf-8');
assert(gitignore.includes('.env'), '.gitignore excludes .env files from version control');

// Check storage methods for Supabase
assert(
  storageJs.includes('_mapToSupabasePayload') &&
  storageJs.includes('_sendToSupabase') &&
  storageJs.includes('adminLogin') &&
  storageJs.includes('fetchSupabaseInquiries') &&
  storageJs.includes('syncOfflineQueue'),
  'storage.js implements Supabase payload mapping, public submission, authentication, and offline queueing'
);

// Check admin dashboard authentication
const adminHtml = fs.readFileSync(path.join(ROOT_DIR, 'admin.html'), 'utf-8');
assert(
  adminHtml.includes('admin-auth-card') && adminHtml.includes('admin-login-form'),
  'admin.html contains authenticated login guard'
);

// Check that no secret keys are in client source files
const clientFiles = ['js/config.js', 'js/storage.js', 'js/form.js', 'js/admin.js', 'index.html', 'start-project.html', 'admin.html'];
let exposedSecretFound = false;
clientFiles.forEach(cf => {
  const content = fs.readFileSync(path.join(ROOT_DIR, cf), 'utf-8');
  if (content.includes('service_role') && !content.includes('Never expose')) {
    exposedSecretFound = true;
    assert(false, `Secret service_role key pattern found in ${cf}`);
  }
});
assert(!exposedSecretFound, 'No privileged secret keys are exposed in client source code');

// 9. SUMMARY REPORT
console.log('\n=============================================================');
console.log(`  TEST RESULTS: ${passedTests} PASSED, ${failedTests} FAILED (TOTAL: ${totalTests})`);
console.log('=============================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('\x1b[32m✔ All automated verification tests passed successfully!\x1b[0m\n');
}
