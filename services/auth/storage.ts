import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { IAuthStorage } from './types';
import { UserSession } from '../../types/auth';
import { computeIntegrityHash, generateSecureId } from '../security';

interface SignedSessionEnvelope {
  version: 2;
  session: UserSession;
  sig: string;
}

export interface SessionHealthSnapshot {
  active: boolean;
  expiresInMinutes: number;
  storageMode: 'web-session' | 'native-signed' | 'memory-only';
  sessionId: string | null;
}

const ENVELOPE_SALT = 'niuconnect.session.integrity.v2';

function signSession(session: UserSession): string {
  const canonical = JSON.stringify({
    token: session.token,
    sessionId: session.sessionId || '',
    expiresAt: session.expiresAt,
    userId: session.user?.id || '',
    role: session.user?.role || 'student',
    status: session.user?.authStatus || 'unauthenticated',
    salt: ENVELOPE_SALT,
  });
  return computeIntegrityHash(canonical);
}

function isSessionExpired(session: UserSession | null | undefined, nowMs = Date.now()): boolean {
  if (!session || typeof session.expiresAt !== 'number') return true;
  return session.expiresAt <= nowMs;
}

/**
 * Hardened Universal Session Storage Adapter
 *
 * - Enforces strict `expiresAt` validation on every read (auto-purging expired tokens).
 * - Signs persisted envelopes with an integrity digest to reject tampered local state.
 * - Uses `window.sessionStorage` on Web (limiting XSS token lifetime to tab session)
 *   and scrubs legacy plaintext `localStorage` tokens automatically.
 * - Persists signed envelopes via `AsyncStorage` on iOS/Android.
 */
class UniversalAuthStorage implements IAuthStorage {
  private memoryCache: UserSession | null = null;
  private readonly STORAGE_KEY = 'niuconnect.auth.session.v2';
  private readonly LEGACY_STORAGE_KEY = 'campusconnect.auth.session.v1';

  private scrubLegacyWebStorage(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(this.LEGACY_STORAGE_KEY);
      }
    } catch {
      // Ignore restricted sandbox storage errors
    }
  }

  private async readRaw(): Promise<string | null> {
    this.scrubLegacyWebStorage();
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.sessionStorage) {
          return window.sessionStorage.getItem(this.STORAGE_KEY);
        }
        return null;
      }
      return await AsyncStorage.getItem(this.STORAGE_KEY);
    } catch {
      return null;
    }
  }

  private async writeRaw(raw: string): Promise<void> {
    this.scrubLegacyWebStorage();
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.sessionStorage) {
          window.sessionStorage.setItem(this.STORAGE_KEY, raw);
        }
        return;
      }
      await AsyncStorage.setItem(this.STORAGE_KEY, raw);
    } catch {
      // Ignore write failures in restricted environments
    }
  }

  private async removeRaw(): Promise<void> {
    this.scrubLegacyWebStorage();
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.sessionStorage) {
          window.sessionStorage.removeItem(this.STORAGE_KEY);
        }
        return;
      }
      await AsyncStorage.removeItem(this.STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  async getSession(): Promise<UserSession | null> {
    if (this.memoryCache) {
      if (isSessionExpired(this.memoryCache)) {
        await this.clearSession();
        return null;
      }
      return this.memoryCache;
    }

    const raw = await this.readRaw();
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw) as SignedSessionEnvelope;
      if (
        !parsed ||
        parsed.version !== 2 ||
        !parsed.session ||
        typeof parsed.sig !== 'string'
      ) {
        await this.clearSession();
        return null;
      }

      const expectedSig = signSession(parsed.session);
      if (parsed.sig !== expectedSig || isSessionExpired(parsed.session)) {
        await this.clearSession();
        return null;
      }

      this.memoryCache = parsed.session;
      return parsed.session;
    } catch {
      await this.clearSession();
      return null;
    }
  }

  async saveSession(session: UserSession): Promise<void> {
    const normalized: UserSession = {
      ...session,
      sessionId: session.sessionId || generateSecureId('sess', 10),
      issuedAt: session.issuedAt || Date.now(),
    };

    if (isSessionExpired(normalized)) {
      await this.clearSession();
      return;
    }

    this.memoryCache = normalized;
    const envelope: SignedSessionEnvelope = {
      version: 2,
      session: normalized,
      sig: signSession(normalized),
    };
    await this.writeRaw(JSON.stringify(envelope));
  }

  async clearSession(): Promise<void> {
    this.memoryCache = null;
    await this.removeRaw();
  }

  async getSessionHealth(): Promise<SessionHealthSnapshot> {
    const session = await this.getSession();
    const storageMode =
      Platform.OS === 'web'
        ? typeof window !== 'undefined' && window.sessionStorage
          ? 'web-session'
          : 'memory-only'
        : 'native-signed';

    if (!session) {
      return {
        active: false,
        expiresInMinutes: 0,
        storageMode,
        sessionId: null,
      };
    }

    const expiresInMinutes = Math.max(
      1,
      Math.round((session.expiresAt - Date.now()) / 60_000)
    );
    return {
      active: true,
      expiresInMinutes,
      storageMode,
      sessionId: session.sessionId || null,
    };
  }
}

export const authStorage = new UniversalAuthStorage();
