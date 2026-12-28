export const adminFirebaseConfig = {
  apiKey: "AIzaSyDZyNK-zG3MYPf4bIXZLqTaFvjvf_LVgEc",
  authDomain: "js-signalcraft.firebaseapp.com",
  databaseURL: "https://js-signalcraft-default-rtdb.firebaseio.com",
  projectId: "js-signalcraft",
  storageBucket: "js-signalcraft.firebasestorage.app",
  messagingSenderId: "640265379878",
  appId: "1:640265379878:web:6ae531777cc20663dc46e7",
  measurementId: "G-DHK4FZHBNY"
};

export const ADMIN_DEFAULTS = {
  companyName: "JS SignalCraft",
  ownerName: "Zakir",
  contactEmail: "mdzakir2007zakir@gmail.com",
  adminEmail: "jszakir21@gmail.com",
  logoUrl: "",
  bgUrl: "",
  accentColor: "#00e5ff",
  announcement: "JS SignalCraft — Core Tools, Dynamic Pages & Live Admin Control",
  maintenanceMode: false,
  adsenseEnabled: false,
  adsenseClient: "",
  privacyText: "JS SignalCraft respects user privacy. Aggregate visit counts are stored in Firebase; local tools process data in your browser.",
  termsText: "All platforms, tools, and dynamic pages under JS SignalCraft are owned and operated by Zakir.",
  ownedTools: {
    voiceAnalyzer: {
      enabled: true,
      maintenance: false,
      adLock: false,
      title: "Voice Analyzer",
      badge: "Audio AI",
      desc: "Waveform, spectrum, RMS metrics, audio file inspection, and browser Speech-to-Text."
    },
    codeDecoder: {
      enabled: true,
      maintenance: false,
      adLock: false,
      title: "Code Decoder",
      badge: "Security Lab",
      desc: "Base64, URL, Hex, Binary, and JSON decode/encode utilities."
    },
    ipLocator: {
      enabled: true,
      maintenance: false,
      adLock: false,
      title: "IP Locator",
      badge: "Net Intel",
      desc: "Lookup your IP or any IPv4/IPv6 address for country, city, ISP, ASN, and coordinates."
    }
  }
};