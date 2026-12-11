import Link from "@docusaurus/Link";
import { useEffect, useState } from "react";
import {
  applyStoredConsent,
  hasGlobalPrivacyControl,
  OPEN_CONSENT_EVENT,
  saveConsent,
} from "./consent";
import styles from "./ConsentBanner.module.css";

export default function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const [gpc, setGpc] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setGpc(hasGlobalPrivacyControl());
    const stored = applyStoredConsent();
    if (stored) {
      setAnalytics(stored.analytics);
      setAdvertising(stored.marketing);
    } else {
      setOpen(true);
    }
    const reopen = () => {
      setCustomizing(true);
      setOpen(true);
    };
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest('a[href$="#cookie-settings"], [data-cookie-settings]')) return;
      event.preventDefault();
      reopen();
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
      document.removeEventListener("click", onClick);
    };
  }, []);

  if (!open) return null;

  const decide = (choice: { analytics: boolean; marketing: boolean }) => {
    try {
      const saved = saveConsent(choice);
      setAnalytics(saved.analytics);
      setAdvertising(saved.marketing);
      setError(false);
      setCustomizing(false);
      setOpen(false);
    } catch (cause) {
      console.error("Unable to save cookie preferences", cause);
      setError(true);
    }
  };

  return (
    <section className={styles.banner} data-consent-banner role="dialog" aria-label="Cookie preferences">
      <p className={styles.text}>
        We use Google to measure site traffic and Reddit to measure advertising.
        HubSpot also runs to capture forms. See our{" "}
        <Link to="/privacy">Privacy Policy</Link>.
      </p>
      {gpc && <p className={styles.text}>Your browser sends a Global Privacy Control signal, so advertising stays off.</p>}
      {error && <p className={styles.text} role="alert">Your preferences could not be saved. Please enable browser storage and try again.</p>}
      {customizing && (
        <div className={styles.options}>
          <label><input type="checkbox" checked disabled /> Essential and HubSpot (always on)</label>
          <label><input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Analytics</label>
          <label><input type="checkbox" checked={advertising && !gpc} disabled={gpc} onChange={(e) => setAdvertising(e.target.checked)} /> Advertising</label>
        </div>
      )}
      <div className={styles.actions}>
        <button type="button" className="button button--secondary button--sm" onClick={() => decide({ analytics: false, marketing: false })}>Reject all</button>
        {customizing ? (
          <button type="button" className="button button--secondary button--sm" onClick={() => decide({ analytics, marketing: advertising })}>Save choices</button>
        ) : (
          <button type="button" className="button button--secondary button--sm" onClick={() => setCustomizing(true)}>Customize</button>
        )}
        <button type="button" className="button button--primary button--sm" onClick={() => decide({ analytics: true, marketing: true })}>Accept all</button>
      </div>
    </section>
  );
}
