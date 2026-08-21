import { useEffect, useMemo, useState } from "react";

function isMobileDevice() {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  const mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  return mobileUA || window.matchMedia("(max-width: 900px)").matches;
}

function isStandaloneMode() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function isIOSSafari() {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isWebkit = /WebKit/i.test(ua);
  const isOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|SamsungBrowser/i.test(ua);
  return isIOS && isWebkit && !isOtherBrowser;
}

function InstallAppPrompt() {
  const [visible, setVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installing, setInstalling] = useState(false);

  const mobile = useMemo(() => isMobileDevice(), []);
  const iosSafari = useMemo(() => isIOSSafari(), []);

  useEffect(() => {
    if (!mobile || isStandaloneMode()) return;

    setVisible(true);

    const onBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
      setVisible(true);
    };

    const onAppInstalled = () => {
      setVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, [mobile]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    setInstalling(true);
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } finally {
      setInstalling(false);
      setDeferredPrompt(null);
      setVisible(false);
    }
  };

  if (!mobile || !visible || isStandaloneMode()) return null;

  return (
    <section className="install-banner" role="status" aria-live="polite">
      <div className="install-banner-text">
        <strong>Install Mumunity App</strong>
        {deferredPrompt ? (
          <p>Get faster access and an app-like experience on your phone.</p>
        ) : iosSafari ? (
          <p>Tap 3 dot menu bar and choose Add to Home Screen.</p>
        ) : (
          <p>Use your browser menu and tap Install App or Add to Home Screen.</p>
        )}
      </div>

      <div className="install-banner-actions">
        {deferredPrompt && (
          <button className="install-btn install-btn-primary" type="button" onClick={handleInstall} disabled={installing}>
            <i class="fa-solid fa-download"></i> &nbsp;&nbsp;{installing ? "Installing..." : "Install"}
          </button>
        )}
        <button className="install-btn install-btn-secondary" type="button" onClick={() => setVisible(false)}>
          Not now
        </button>
      </div>
    </section>
  );
}

export default InstallAppPrompt;
