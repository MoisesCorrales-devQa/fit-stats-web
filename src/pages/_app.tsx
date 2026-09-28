import "@/styles/globals.css";
import type { AppProps } from "next/app";
import ScrollReveal from "@/components/ScrollReveal";
import FirebaseAnalytics from "@/components/FirebaseAnalytics";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <ScrollReveal />
      <Component {...pageProps} />
      <FirebaseAnalytics />
    </>
  );
}
