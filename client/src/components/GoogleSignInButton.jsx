import { useEffect, useRef, useState } from "react";

const GOOGLE_SCRIPT_ID = "pricepulse-google-identity-services";
const GOOGLE_SCRIPT_URL = "https://accounts.google.com/gsi/client";

export default function GoogleSignInButton({ onCredential, text = "continue_with", disabled = false, loading = false }) {
  const containerRef = useRef(null);
  const callbackRef = useRef(onCredential);
  const [error, setError] = useState("");
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
  const configurationMissing = !clientId;

  useEffect(() => { callbackRef.current = onCredential; }, [onCredential]);

  useEffect(() => {
    if (!clientId) {
      setError("Google sign-in is not configured. Add VITE_GOOGLE_CLIENT_ID to client/.env.");
      return undefined;
    }

    let resizeObserver;
    let disposed = false;
    const renderButton = () => {
      const googleIdentity = window.google?.accounts?.id;
      const container = containerRef.current;
      if (!googleIdentity || !container || disposed) return;
      container.replaceChildren();
      const width = Math.max(200, Math.min(400, Math.floor(container.clientWidth || 360)));
      googleIdentity.renderButton(container, {
        type: "standard",
        theme: "filled_black",
        size: "large",
        text,
        shape: "rectangular",
        logo_alignment: "left",
        width
      });
    };

    const initialize = () => {
      if (disposed || !window.google?.accounts?.id) return false;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response?.credential) callbackRef.current?.(response.credential);
          else setError("Google did not return a sign-in credential. Please try again.");
        }
      });
      renderButton();
      if (containerRef.current && "ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(renderButton);
        resizeObserver.observe(containerRef.current);
      }
      return true;
    };

    if (initialize()) return () => { disposed = true; resizeObserver?.disconnect(); };

    let script = document.getElementById(GOOGLE_SCRIPT_ID);
    const handleLoad = () => {
      script.dataset.loaded = "true";
      if (!initialize() && !disposed) setError("Google sign-in could not be loaded. Please refresh and try again.");
    };
    const handleError = () => setError("Google sign-in could not be loaded. Check your connection and try again.");
    if (!script) {
      script = document.createElement("script");
      script.id = GOOGLE_SCRIPT_ID;
      script.src = GOOGLE_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);
    if (script.dataset.loaded === "true") handleLoad();
    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      script?.removeEventListener("load", handleLoad);
      script?.removeEventListener("error", handleError);
    };
  }, [clientId, text]);

  return <div className="google-signin-block">
    {configurationMissing
      ? <div className="google-signin-unavailable" role="status"><span aria-hidden="true">G</span><span><b>Google sign-in unavailable</b><small>Configure the Google Client ID to enable it.</small></span></div>
      : <div className={`google-signin-button${disabled ? " is-disabled" : ""}`} ref={containerRef} aria-busy={disabled} />}
    {loading && <p className="google-signin-loading" role="status" aria-live="polite">Connecting securely with Google…</p>}
    {error && !configurationMissing && <p className="google-signin-error" role="status">{error}</p>}
  </div>;
}
