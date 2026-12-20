import { getApps, initializeApp } from "firebase/app";
import type { Analytics } from "firebase/analytics";

type FirebaseAnalyticsConsentEvent = CustomEvent<{ granted: boolean }>;

const firebaseConfig = {
  apiKey: "AIzaSyAhPnzpaUSOVA9S-gLtXmVcVA4vzp2sydI",
  authDomain: "fitstats-cce0d.firebaseapp.com",
  projectId: "fitstats-cce0d",
  storageBucket: "fitstats-cce0d.firebasestorage.app",
  messagingSenderId: "435918299473",
  appId: "1:435918299473:web:1b2fb9bc1100a487207370",
  measurementId: "G-FSZS7XY1Q2",
};

let analytics: Analytics | null = null;
let analyticsEnabled = false;
let analyticsConsentGranted = false;
let pendingPagePath: string | null = null;
let analyticsInitialization: Promise<void> | null = null;

function hasFirebaseConfig() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId &&
      firebaseConfig.measurementId,
  );
}

function enableAnalytics() {
  if (typeof window === "undefined" || !hasFirebaseConfig()) return;
  if (analyticsInitialization) return;

  analyticsInitialization = (async () => {
    try {
      const { isSupported, initializeAnalytics, logEvent, setAnalyticsCollectionEnabled } =
        await import("firebase/analytics");
      if (!(await isSupported())) return;
      if (!analyticsConsentGranted) return;

      if (analytics) {
        analyticsEnabled = true;
        setAnalyticsCollectionEnabled(analytics, true);
        if (pendingPagePath) {
          const pagePath = pendingPagePath;
          pendingPagePath = null;
          logEvent(analytics, "page_view", getPageViewParams(pagePath));
        }
        return;
      }

      const app =
        getApps().find((existingApp) => existingApp.name === "fitstats-web") ??
        initializeApp(firebaseConfig, "fitstats-web");

      analytics = initializeAnalytics(app, { config: { send_page_view: false } });
      analyticsEnabled = true;
      setAnalyticsCollectionEnabled(analytics, true);

      if (pendingPagePath) {
        const pagePath = pendingPagePath;
        pendingPagePath = null;
        logEvent(analytics, "page_view", getPageViewParams(pagePath));
      }
    } catch {
      // Analytics stays disabled when the browser or Firebase configuration is unavailable.
    } finally {
      analyticsInitialization = null;
    }
  })();
}

function getPageViewParams(pagePath: string) {
  return {
    page_path: pagePath,
    page_location: window.location.origin + pagePath,
    page_title: document.title,
    locale: pagePath === "/en" || pagePath.startsWith("/en/") ? "en" : "es",
  };
}

function logPageView(pagePath: string) {
  if (!analyticsEnabled || !analytics) {
    pendingPagePath = pagePath;
    return;
  }

  void import("firebase/analytics").then(({ logEvent }) => {
    logEvent(analytics!, "page_view", getPageViewParams(pagePath));
  });
}

export function handleAnalyticsConsent(event: Event) {
  const { granted } = (event as FirebaseAnalyticsConsentEvent).detail;
  analyticsConsentGranted = granted;
  if (granted) {
    void enableAnalytics();
  } else {
    analyticsEnabled = false;
    if (analytics) {
      void import("firebase/analytics").then(({ setAnalyticsCollectionEnabled }) => {
        setAnalyticsCollectionEnabled(analytics!, false);
      });
    }
  }
}

export function trackPageView(pagePath: string) {
  logPageView(pagePath);
}

export function trackAppStoreClick(locale: "es" | "en", location: string) {
  if (!analyticsEnabled || !analytics) return;

  void import("firebase/analytics").then(({ logEvent }) => {
    logEvent(analytics!, "app_store_click", { locale, location });
  });
}

export function trackGooglePlayClick(locale: "es" | "en", location: string) {
  if (!analyticsEnabled || !analytics) return;

  void import("firebase/analytics").then(({ logEvent }) => {
    logEvent(analytics!, "google_play_click", { locale, location });
  });
}
