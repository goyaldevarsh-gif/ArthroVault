import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import {
  GoogleAuthProvider,
  getAuth,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';
import type { Backend } from './types';

const EMAIL_KEY = 'arthrovault.signin-email';

/** Gemini model for the AI Assistant (Gemini Developer API via Firebase AI Logic). */
export const AI_MODEL = 'gemini-3.5-flash-lite';

/**
 * Firestore layout (rules in firestore.rules):
 *   vaults_arthro/{uid}  { data, updatedAt }   owner only: bookmarks and notes
 */
export function createFirebaseBackend(config: { apiKey: string; authDomain: string; projectId: string; appId: string; recaptchaKey?: string }): Backend {
  const app = initializeApp(config, 'arthrovault');
  if (config.recaptchaKey) {
    if (import.meta.env.DEV) (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(config.recaptchaKey), isTokenAutoRefreshEnabled: true });
  }
  const auth = getAuth(app);
  const db = getFirestore(app);
  const msg = (e: unknown) => (e instanceof Error ? e.message.replace(/^Firebase: /, '') : 'Something went wrong.');

  // Complete an email-link sign-in when the user opens the link.
  if (isSignInWithEmailLink(auth, window.location.href)) {
    const email = localStorage.getItem(EMAIL_KEY) ?? window.prompt('Confirm your email to finish signing in');
    if (email) {
      signInWithEmailLink(auth, email, window.location.href)
        .then(() => localStorage.removeItem(EMAIL_KEY))
        .catch(() => undefined);
    }
  }

  return {
    onUser(cb) {
      return onAuthStateChanged(auth, (u) => cb(u ? { id: u.uid, email: u.email, name: u.displayName } : null));
    },
    async sendEmailLink(email) {
      try {
        await sendSignInLinkToEmail(auth, email, { url: window.location.origin + window.location.pathname, handleCodeInApp: true });
        localStorage.setItem(EMAIL_KEY, email);
        return null;
      } catch (e) {
        return msg(e);
      }
    },
    async signInWithGoogle() {
      try {
        await signInWithPopup(auth, new GoogleAuthProvider());
        return null;
      } catch (e) {
        return msg(e);
      }
    },
    async signOut() {
      await signOut(auth);
    },
    async loadVault(uid) {
      const snap = await getDoc(doc(db, 'vaults_arthro', uid));
      return snap.exists() ? (snap.data().data ?? null) : null;
    },
    async saveVault(uid, data) {
      try {
        await setDoc(doc(db, 'vaults_arthro', uid), { data: JSON.parse(JSON.stringify(data)), updatedAt: serverTimestamp() });
        return null;
      } catch (e) {
        return msg(e);
      }
    },
    aiReady: !!config.recaptchaKey,
    async askAI(question, system) {
      try {
        const { getAI, getGenerativeModel, GoogleAIBackend } = await import('firebase/ai');
        const ai = getAI(app, { backend: new GoogleAIBackend() });
        const model = getGenerativeModel(ai, { model: AI_MODEL, systemInstruction: system, generationConfig: { temperature: 0.2, maxOutputTokens: 1200 } });
        const res = await model.generateContent(question);
        const text = res.response.text().trim();
        return text ? { text } : { error: 'No answer came back. Please try again.' };
      } catch (e) {
        return { error: msg(e) };
      }
    }
  };
}
