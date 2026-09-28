import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { handleAnalyticsConsent, trackPageView } from "@/lib/firebaseAnalytics";

export default function FirebaseAnalytics() {
  const router = useRouter();
  const initialPath = useRef(router.asPath);

  useEffect(() => {
    const onConsent = (event: Event) => handleAnalyticsConsent(event);
    const onRouteChange = (url: string) => trackPageView(url);

    window.addEventListener("fitstats:analytics-consent", onConsent);
    router.events.on("routeChangeComplete", onRouteChange);
    trackPageView(initialPath.current);

    return () => {
      window.removeEventListener("fitstats:analytics-consent", onConsent);
      router.events.off("routeChangeComplete", onRouteChange);
    };
  }, [router.events]);

  return null;
}
