/**
 * Backend adapter. The app talks only to this interface so the provider (Firebase) can be swapped.
 * Without Firebase keys the app runs fully on this device and these features stay hidden.
 */
export interface BackendUser {
  id: string;
  email: string | null;
  name: string | null;
}

export interface Backend {
  onUser(cb: (u: BackendUser | null) => void): () => void;
  /** Sends a passwordless sign-in link. Returns an error message or null. */
  sendEmailLink(email: string): Promise<string | null>;
  signInWithGoogle(): Promise<string | null>;
  signOut(): Promise<void>;
  loadVault(uid: string): Promise<unknown | null>;
  saveVault(uid: string, data: unknown): Promise<string | null>;
  /** True when App Check (reCAPTCHA Enterprise) is configured, which Firebase AI Logic requires. */
  aiReady: boolean;
  askAI(question: string, system: string): Promise<{ text: string } | { error: string }>;
}
