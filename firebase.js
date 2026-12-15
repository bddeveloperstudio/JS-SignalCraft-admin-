// JS SignalCraft Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDZyNK-zG3MYPf4bIXZLqTaFvjvf_LVgEc",
  authDomain: "js-signalcraft.firebaseapp.com",
  projectId: "js-signalcraft",
  storageBucket: "js-signalcraft.firebasestorage.app",
  messagingSenderId: "640265379878",
  appId: "1:640265379878:web:6ae531777cc20663dc46e7",
  measurementId: "G-DHK4FZHBNY"
};

(function initSignalCraftFirebase() {
  if (!window.firebase) {
    window.SC_FIREBASE = { ready: false, db: null, auth: null };
    return;
  }
  const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig);
  const db = firebase.database ? firebase.database() : null;
  const auth = firebase.auth ? firebase.auth() : null;

  window.SC_FIREBASE = {
    ready: true,
    app,
    db,
    auth,
    config: firebaseConfig
  };
})();