export function friendlyFirebaseError(err: any): string {
  const code = err?.code as string | undefined;
  switch (code) {
    case 'permission-denied':
    case 'firestore/permission-denied':
      return 'Firestore denied the request. Most likely your security rules are blocking writes. See README → Firebase setup → Security rules.';
    case 'unauthenticated':
    case 'auth/requires-recent-login':
      return 'You need to sign in again to do that.';
    case 'not-found':
    case 'firestore/not-found':
      return 'Resource not found.';
    case 'already-exists':
      return 'That item already exists.';
    case 'failed-precondition':
      return 'Operation failed. A Firestore index may be required (check the browser console for a link to create it).';
    case 'resource-exhausted':
      return 'Quota exceeded. Check your Firebase plan.';
    case 'unavailable':
      return 'Firestore is unreachable. Check your network connection.';
    case 'auth/invalid-email':
      return 'That email looks invalid.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Wrong email or password.';
    case 'auth/email-already-in-use':
      return 'That email is already registered.';
    case 'auth/weak-password':
      return 'Password is too weak (min 6 characters).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Try again later.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection.';
    case 'auth/configuration-not-found':
      return 'Firebase Auth is not configured for this project. Enable Email/Password in the Firebase console under Authentication → Sign-in method.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is disabled. Enable it in Firebase console → Authentication → Sign-in method.';
    default:
      return err?.message || 'Something went wrong.';
  }
}
