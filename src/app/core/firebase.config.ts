/**
 * Firebase web app config (project: flight-info-challenge-c3b96).
 * These are public identifiers, not secrets: access is controlled by Firebase Auth
 * settings and authorized domains, not by hiding these values.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyBMAWEIjIKOdJMZ_OtaEGIkLSitKxS-RVk',
  authDomain: 'flight-info-challenge-c3b96.firebaseapp.com',
  projectId: 'flight-info-challenge-c3b96',
  appId: '1:698356854659:web:527954a3847acee66410b6',
};

export const isFirebaseConfigured = !Object.values(firebaseConfig).some((v) => v.includes('YOUR_'));
