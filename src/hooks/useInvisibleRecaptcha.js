"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Google reCAPTCHA Enterprise, as Wix requires for member sign-up and login.
// Wix supplies the site keys: wixClient.auth.captchaVisibleSiteKey (checkbox,
// needed for register) and wixClient.auth.captchaInvisibleSiteKey (login).
// The Enterprise library must be used; the standard api.js keys don't work.
const SCRIPT_ID = "google-recaptcha-enterprise";
const TIMEOUT_MS = 60000;

// Loads enterprise.js once and calls back when grecaptcha.enterprise is ready
function whenRecaptchaReady(cb) {
  const ready = () => window.grecaptcha.enterprise.ready(cb);
  if (window.grecaptcha?.enterprise?.render) return ready();
  (window.__trenovaRecaptchaQueue ||= []).push(ready);
  window.__trenovaRecaptchaLoaded = () => {
    (window.__trenovaRecaptchaQueue || []).splice(0).forEach((fn) => fn());
  };
  if (!document.getElementById(SCRIPT_ID)) {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://www.google.com/recaptcha/enterprise.js?render=explicit&onload=__trenovaRecaptchaLoaded";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }
}

// Invisible widget. Usage: <div ref={container} />, then `await getToken()`.
export function useInvisibleRecaptcha(siteKey) {
  const container = useRef(null);
  const widget = useRef(null);
  const pending = useRef(null);

  const settle = (fn, value) => {
    const p = pending.current;
    pending.current = null;
    if (p) {
      clearTimeout(p.timer);
      p[fn](value);
    }
  };

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    whenRecaptchaReady(() => {
      if (cancelled || widget.current !== null || !container.current) return;
      widget.current = window.grecaptcha.enterprise.render(container.current, {
        sitekey: siteKey,
        size: "invisible",
        badge: "bottomleft",
        callback: (token) => settle("resolve", token),
        "error-callback": () => settle("reject", new Error("reCAPTCHA failed")),
        "expired-callback": () => settle("reject", new Error("reCAPTCHA expired")),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [siteKey]);

  const getToken = useCallback(
    () =>
      new Promise((resolve, reject) => {
        if (widget.current === null) {
          reject(new Error("reCAPTCHA not loaded"));
          return;
        }
        settle("reject", new Error("replaced by a newer request"));
        const timer = setTimeout(() => settle("reject", new Error("reCAPTCHA timed out")), TIMEOUT_MS);
        pending.current = { resolve, reject, timer };
        window.grecaptcha.enterprise.reset(widget.current);
        window.grecaptcha.enterprise.execute(widget.current);
      }),
    []
  );

  return { container, getToken };
}

// Visible "I'm not a robot" checkbox. `token` is set once the box is ticked;
// call reset() after each attempt, because a token can only be used once.
export function useCheckboxRecaptcha(siteKey) {
  const container = useRef(null);
  const widget = useRef(null);
  const [token, setToken] = useState("");

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    whenRecaptchaReady(() => {
      if (cancelled || widget.current !== null || !container.current) return;
      widget.current = window.grecaptcha.enterprise.render(container.current, {
        sitekey: siteKey,
        callback: (t) => setToken(t),
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [siteKey]);

  const reset = useCallback(() => {
    setToken("");
    if (widget.current !== null) window.grecaptcha.enterprise.reset(widget.current);
  }, []);

  return { container, token, reset };
}
