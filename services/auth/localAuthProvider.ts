import {
  AuthResponse,
  LoginCredentials,
  OtpVerifyResponse,
  PasswordResetResponse,
  RegisterData,
  StudentOnboardingData,
  AltVerificationData,
  UserProfile,
  UserRole,
  UserSession,
} from '../../types/auth';
import { IAuthService } from './types';
import { authStorage } from './storage';
import { getCollegeById, validateInstitutionalEmail } from './collegeDirectory';
import {
  SlidingRateLimiter,
  generateSecureId,
  isDevRuntime,
  sanitizeUserText,
} from '../security';

const loginLimiter = new SlidingRateLimiter({
  maxAttempts: 5,
  windowMs: 5 * 60 * 1000,
  lockoutMs: 2 * 60 * 1000,
});

const otpLimiter = new SlidingRateLimiter({
  maxAttempts: 5,
  windowMs: 5 * 60 * 1000,
  lockoutMs: 2 * 60 * 1000,
});

function resolveInitialRole(email: string): UserRole {
  const clean = email.toLowerCase();
  if (
    clean === 'admin@niu.edu.in' ||
    clean === 'uttamraj.singh@niu.edu.in'
  ) {
    return 'admin';
  }
  if (clean.startsWith('organizer@') || clean.startsWith('club.lead@')) {
    return 'organizer';
  }
  return 'student';
}

/**
 * Local Development & Prototyping Auth Provider (Hardened)
 *
 * - Strictly gates mock OTP verification behind `isDevRuntime()` (`__DEV__`).
 * - Enforces sliding-window brute-force lockouts on login and OTP attempts.
 * - Uses CSPRNG (`generateSecureId`) for user IDs, session IDs, and bearer tokens.
 * - Sanitizes user-supplied strings against control-character and BiDi injection.
 */
export class LocalAuthProvider implements IAuthService {
  readonly providerName = 'Local Development Provider';
  readonly isConfigured = true;

  static readonly DEV_TEST_OTP = '123456';

  async getCurrentSession(): Promise<UserSession | null> {
    return authStorage.getSession();
  }

  async logout(): Promise<void> {
    await authStorage.clearSession();
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const email = sanitizeUserText(credentials.email, 160).toLowerCase();
    const rateKey = `login:${email || 'unknown'}`;
    const limit = loginLimiter.check(rateKey);

    if (!limit.allowed) {
      return {
        success: false,
        error: `Too many sign-in attempts. Try again in ${limit.retryAfterSeconds}s.`,
      };
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      loginLimiter.recordFailure(rateKey);
      return { success: false, error: 'Please enter a valid email address.' };
    }

    if (!credentials.password || credentials.password.length < 8) {
      const after = loginLimiter.recordFailure(rateKey);
      return {
        success: false,
        error: after.allowed
          ? 'Password must be at least 8 characters.'
          : `Account temporarily locked. Retry in ${after.retryAfterSeconds}s.`,
      };
    }

    loginLimiter.reset(rateKey);

    const existingSession = await authStorage.getSession();
    if (existingSession && existingSession.user.email.toLowerCase() === email) {
      return {
        success: true,
        user: existingSession.user,
        sessionToken: existingSession.token,
        nextStatus: existingSession.user.authStatus,
      };
    }

    const defaultUser: UserProfile = {
      id: generateSecureId('usr', 10),
      email,
      fullName: 'Uttamraj Singh',
      collegeId: 'niu',
      collegeName: 'Noida International University',
      collegeDomain: 'niu.edu.in',
      institutionalEmail: email.endsWith('@niu.edu.in')
        ? email
        : 'uttamraj.singh@niu.edu.in',
      courseOrBranch: '3rd Year • CSE (AI/ML) • Section C',
      graduationYear: '2027',
      collegeVerificationStatus: 'verified',
      role: resolveInitialRole(email),
      erpId: 'NIU-24-14789',
      erpVisibility: 'campus',
      authStatus: 'fully_onboarded',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    const now = Date.now();
    const session: UserSession = {
      token: generateSecureId('niu_tok', 18),
      sessionId: generateSecureId('sess', 10),
      issuedAt: now,
      expiresAt: now + 86_400 * 1000 * 3, // 72-hour rolling TTL
      user: defaultUser,
    };

    await authStorage.saveSession(session);

    return {
      success: true,
      user: defaultUser,
      sessionToken: session.token,
      nextStatus: 'fully_onboarded',
    };
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const email = sanitizeUserText(data.email, 160).toLowerCase();
    const fullName = sanitizeUserText(data.fullName, 80);

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, error: 'Valid email address is required.' };
    }
    if (fullName.length < 2) {
      return { success: false, error: 'Full name is required.' };
    }
    if (data.password !== undefined && data.password.length < 8) {
      return { success: false, error: 'Password must be at least 8 characters.' };
    }
    if (!data.agreedToTerms) {
      return { success: false, error: 'You must accept the terms and community guidelines.' };
    }

    const newUser: UserProfile = {
      id: generateSecureId('usr', 10),
      email,
      fullName,
      collegeVerificationStatus: 'unverified',
      role: 'student',
      erpVisibility: 'campus',
      authStatus: 'registration_incomplete',
      createdAt: new Date().toISOString(),
    };

    const now = Date.now();
    const session: UserSession = {
      token: generateSecureId('niu_reg', 18),
      sessionId: generateSecureId('sess', 10),
      issuedAt: now,
      expiresAt: now + 86_400 * 1000,
      user: newUser,
    };

    await authStorage.saveSession(session);

    return {
      success: true,
      user: newUser,
      sessionToken: session.token,
      nextStatus: 'registration_incomplete',
      message: 'Account created. Please complete student onboarding.',
    };
  }

  async loginWithGoogle(): Promise<AuthResponse> {
    if (!isDevRuntime()) {
      return {
        success: false,
        error: 'OAuth provider is not configured for production.',
      };
    }

    const googleUser: UserProfile = {
      id: generateSecureId('usr_g', 10),
      email: 'priya.sharma@niu.edu.in',
      fullName: 'Priya Sharma',
      collegeId: 'niu',
      collegeName: 'Noida International University',
      collegeDomain: 'niu.edu.in',
      courseOrBranch: 'B.Tech CSE (AI/ML)',
      graduationYear: '2026',
      collegeVerificationStatus: 'pending_email',
      role: 'organizer',
      erpId: 'NIU-23-14102',
      erpVisibility: 'campus',
      authStatus: 'email_verification_pending',
      createdAt: new Date().toISOString(),
    };

    const now = Date.now();
    const session: UserSession = {
      token: generateSecureId('niu_oauth', 18),
      sessionId: generateSecureId('sess', 10),
      issuedAt: now,
      expiresAt: now + 86_400 * 1000 * 3,
      user: googleUser,
    };

    await authStorage.saveSession(session);

    return {
      success: true,
      user: googleUser,
      sessionToken: session.token,
      nextStatus: 'email_verification_pending',
    };
  }

  async requestPasswordReset(email: string): Promise<PasswordResetResponse> {
    const clean = sanitizeUserText(email, 160).toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      return { success: false, message: 'Invalid email address provided.' };
    }

    // Generic response prevents account enumeration
    return {
      success: true,
      message: 'If an account matches this institutional email, reset instructions have been sent.',
    };
  }

  async submitStudentOnboarding(data: StudentOnboardingData): Promise<AuthResponse> {
    const session = await authStorage.getSession();
    if (!session) {
      return { success: false, error: 'No active session found. Please register or login.' };
    }

    const college = getCollegeById(data.collegeId);
    if (!college) {
      return { success: false, error: 'Selected college was not found in directory.' };
    }

    let nextStatus: UserProfile['authStatus'] = 'email_verification_pending';
    let collegeVerificationStatus: UserProfile['collegeVerificationStatus'] = 'pending_email';

    if (!college.hasInstitutionalEmail) {
      nextStatus = 'college_verification_pending';
      collegeVerificationStatus = 'pending_admin_review';
    }

    const cleanInstEmail = data.institutionalEmail
      ? sanitizeUserText(data.institutionalEmail, 160).toLowerCase()
      : undefined;

    if (cleanInstEmail) {
      const emailCheck = validateInstitutionalEmail(cleanInstEmail, college);
      if (!emailCheck.isValid) {
        return { success: false, error: emailCheck.message };
      }
    }

    const updatedUser: UserProfile = {
      ...session.user,
      collegeId: college.id,
      collegeName: college.name,
      collegeDomain: college.domain,
      institutionalEmail: cleanInstEmail,
      courseOrBranch: sanitizeUserText(data.courseOrBranch, 100),
      graduationYear: sanitizeUserText(data.graduationYear, 10),
      avatarPreset: data.avatarPreset,
      collegeVerificationStatus,
      authStatus: nextStatus,
    };

    await authStorage.saveSession({
      ...session,
      user: updatedUser,
    });

    return {
      success: true,
      user: updatedUser,
      nextStatus,
      message: college.hasInstitutionalEmail
        ? 'Profile saved. Please verify your institutional email.'
        : 'Profile saved. Please submit student documentation for admin review.',
    };
  }

  async verifyEmailOtp(
    otp: string,
    verificationType: 'account' | 'institutional'
  ): Promise<OtpVerifyResponse> {
    if (!isDevRuntime()) {
      return {
        success: false,
        error: 'Production OTP verification service is not configured.',
      };
    }

    const session = await authStorage.getSession();
    if (!session) {
      return { success: false, error: 'Session expired. Please log in again.' };
    }

    const rateKey = `otp:${session.user.id}`;
    const limit = otpLimiter.check(rateKey);
    if (!limit.allowed) {
      return {
        success: false,
        error: `Too many failed OTP attempts. Locked for ${limit.retryAfterSeconds}s.`,
      };
    }

    const cleanOtp = sanitizeUserText(otp, 12);
    if (!/^\d{6}$/.test(cleanOtp)) {
      return { success: false, error: 'OTP must be 6 numeric digits.' };
    }

    if (cleanOtp !== LocalAuthProvider.DEV_TEST_OTP) {
      const after = otpLimiter.recordFailure(rateKey);
      return {
        success: false,
        error: after.allowed
          ? `Invalid verification code (${after.remainingAttempts} attempts left).`
          : `Too many failed attempts. Locked for ${after.retryAfterSeconds}s.`,
      };
    }

    otpLimiter.reset(rateKey);

    let nextStatus: UserProfile['authStatus'] = 'fully_onboarded';
    let collegeStatus = session.user.collegeVerificationStatus;

    if (verificationType === 'institutional' || session.user.collegeName) {
      collegeStatus = 'verified';
      nextStatus = 'fully_onboarded';
    } else {
      nextStatus = 'registration_incomplete';
    }

    const updatedUser: UserProfile = {
      ...session.user,
      collegeVerificationStatus: collegeStatus,
      authStatus: nextStatus,
    };

    await authStorage.saveSession({
      ...session,
      user: updatedUser,
    });

    return {
      success: true,
      user: updatedUser,
      nextStatus,
      message: 'Verification successful. Welcome to NIU Connect.',
    };
  }

  async resendEmailOtp(
    email: string,
    _verificationType: 'account' | 'institutional'
  ): Promise<{ success: boolean; message: string; cooldownSeconds: number }> {
    const clean = sanitizeUserText(email, 160);
    return {
      success: true,
      message: isDevRuntime()
        ? `Verification code sent to ${clean}. (Dev code: ${LocalAuthProvider.DEV_TEST_OTP})`
        : `Verification code sent to ${clean}.`,
      cooldownSeconds: 45,
    };
  }

  async submitAlternativeCollegeVerification(data: AltVerificationData): Promise<AuthResponse> {
    const session = await authStorage.getSession();
    if (!session) {
      return { success: false, error: 'No active session found.' };
    }

    const studentId = sanitizeUserText(data.studentIdNumber, 40);
    if (!studentId) {
      return { success: false, error: 'Student ID or ERP number is required.' };
    }

    const docName = sanitizeUserText(data.documentName, 120);
    const notes = data.notes ? sanitizeUserText(data.notes, 400) : undefined;

    const updatedUser: UserProfile = {
      ...session.user,
      erpId: studentId,
      collegeVerificationStatus: 'pending_admin_review',
      authStatus: 'college_verification_pending',
      altVerificationReason: notes || `Submitted ${data.documentType}: ${docName}`,
      altVerificationDocName: docName,
    };

    await authStorage.saveSession({
      ...session,
      user: updatedUser,
    });

    return {
      success: true,
      user: updatedUser,
      nextStatus: 'college_verification_pending',
      message: 'Credentials submitted for NIU campus administrator verification.',
    };
  }
}
