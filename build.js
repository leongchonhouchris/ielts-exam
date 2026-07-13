/**
 * build.js — pre-deploy build script for IELTS Exam Simulator
 *
 * Reads index.html and admin.html, substitutes %%TOKEN%% placeholders
 * with real values from environment variables, then writes all site
 * files to /dist. No npm dependencies required.
 *
 * Run automatically by Netlify via: node build.js
 * Required environment variables (set in Netlify dashboard):
 *   FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID,
 *   FIREBASE_STORAGE_BUCKET, FIREBASE_MESSAGING_SENDER_ID, FIREBASE_APP_ID
 */

const fs   = require('fs');
const path = require('path');

/* ── CONFIG ── */
const SRC  = __dirname;
const DIST = path.join(__dirname, 'dist');

// Files that need token substitution
const TEMPLATE_FILES = ['index.html', 'admin.html'];

// Files that are copied as-is
const COPY_FILES = [
  'questions.json',
  'exams.json',
];

// Token → environment variable mapping
const TOKENS = {
  '%%FIREBASE_API_KEY%%':             'FIREBASE_API_KEY',
  '%%FIREBASE_AUTH_DOMAIN%%':         'FIREBASE_AUTH_DOMAIN',
  '%%FIREBASE_PROJECT_ID%%':          'FIREBASE_PROJECT_ID',
  '%%FIREBASE_STORAGE_BUCKET%%':      'FIREBASE_STORAGE_BUCKET',
  '%%FIREBASE_MESSAGING_SENDER_ID%%': 'FIREBASE_MESSAGING_SENDER_ID',
  '%%FIREBASE_APP_ID%%':              'FIREBASE_APP_ID',
};

/* ── VALIDATE ENV VARS ── */
const missing = Object.values(TOKENS).filter(v => !process.env[v]);
if (missing.length > 0) {
  console.error('❌ Build failed: missing environment variables:');
  missing.forEach(v => console.error('   •', v));
  process.exit(1);
}

/* ── PREPARE DIST ── */
if (!fs.existsSync(DIST)) fs.mkdirSync(DIST, { recursive: true });

/* ── SUBSTITUTE TEMPLATE FILES ── */
TEMPLATE_FILES.forEach(filename => {
  const srcPath  = path.join(SRC, filename);
  const distPath = path.join(DIST, filename);

  if (!fs.existsSync(srcPath)) {
    console.warn(`⚠️  Skipping ${filename} (not found)`);
    return;
  }

  let content = fs.readFileSync(srcPath, 'utf8');

  Object.entries(TOKENS).forEach(([token, envVar]) => {
    content = content.replaceAll(token, process.env[envVar]);
  });

  fs.writeFileSync(distPath, content, 'utf8');
  console.log(`✓ Built ${filename}`);
});

/* ── COPY STATIC FILES ── */
COPY_FILES.forEach(filename => {
  const srcPath  = path.join(SRC, filename);
  const distPath = path.join(DIST, filename);

  if (!fs.existsSync(srcPath)) {
    console.warn(`⚠️  Skipping ${filename} (not found)`);
    return;
  }

  fs.copyFileSync(srcPath, distPath);
  console.log(`✓ Copied ${filename}`);
});

/* ── COPY NETLIFY FUNCTIONS ── */
// Netlify functions are resolved from the repo root, not from dist.
// No action needed here — netlify.toml points to netlify/functions/ directly.

console.log('\n✅ Build complete → dist/');
