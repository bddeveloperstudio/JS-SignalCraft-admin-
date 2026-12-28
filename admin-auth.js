import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export function initAdminAuth(app, allowedEmail, onReady) {
  const auth = getAuth(app);

  onAuthStateChanged(auth, async (user) => {
    const email = user?.email?.toLowerCase() || "";
    if (user && email === allowedEmail.toLowerCase()) {
      onReady(user);
    } else {
      if (user) await signOut(auth);
      onReady(null);
    }
  });

  return {
    login: (email, password) => signInWithEmailAndPassword(auth, email, password),
    logout: () => signOut(auth)
  };
}