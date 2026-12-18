/**
 * Firebase web app config. Get these values from:
 * Firebase console → Project settings → General → Your apps → Web app → SDK setup and configuration.
 * They are public identifiers (not secrets); access is controlled by Auth settings, not by hiding them.
 */
export const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  appId: 'YOUR_APP_ID',
};

export const isFirebaseConfigured = !Object.values(firebaseConfig).some((v) => v.startsWith('YOUR_') || v.includes('YOUR_'));
