import { inject, Injectable, Injector, runInInjectionContext } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from '@angular/fire/auth';

const DOMAIN = 'basketdraft.app';

export type AuthResult = 'logged_in' | 'registered' | 'wrong_password' | 'weak_password';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private injector = inject(Injector);

  private toEmail(username: string): string {
    return username.includes('@') ? username.toLowerCase() : `${username.toLowerCase()}@${DOMAIN}`;
  }

  async loginOrRegister(username: string, password: string): Promise<AuthResult> {
    const email = this.toEmail(username);

    // 1. Try to sign in
    try {
      await runInInjectionContext(this.injector, () =>
        signInWithEmailAndPassword(this.auth, email, password)
      );
      return 'logged_in';
    } catch (signInErr: any) {
      // invalid-credential = wrong password OR user not found (enumeration protection)
      // user-not-found = legacy SDK behaviour
      const maybeNotFound =
        signInErr?.code === 'auth/user-not-found' ||
        signInErr?.code === 'auth/invalid-credential';

      if (!maybeNotFound) return 'wrong_password';
    }

    // 2. Sign-in failed — try to register (user likely doesn't exist)
    try {
      const cred = await runInInjectionContext(this.injector, () =>
        createUserWithEmailAndPassword(this.auth, email, password)
      );
      const displayName = username.includes('@') ? username.split('@')[0] : username;
      await updateProfile(cred.user, { displayName });
      return 'registered';
    } catch (regErr: any) {
      if (regErr?.code === 'auth/email-already-in-use') return 'wrong_password';
      if (regErr?.code === 'auth/weak-password') return 'weak_password';
      return 'wrong_password';
    }
  }

  getCurrentUsername(): string {
    const user = this.auth.currentUser;
    return user?.displayName ?? user?.email?.split('@')[0] ?? '';
  }

  async logout(): Promise<void> {
    await runInInjectionContext(this.injector, () => signOut(this.auth));
  }
}
