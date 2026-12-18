"use client";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};
declare global {
  interface Window { turnstile?: TurnstileApi }
}

/**
 * Cloudflare Turnstile, rendered explicitly so it survives client-side navigation.
 * Puts the token in a hidden input named "cf-turnstile-response".
 */
export function Turnstile({ siteKey, nonce, resetKey }: { siteKey: string; nonce?: string; resetKey?: unknown }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.turnstile) setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !box.current || !window.turnstile) return;
    const dark = document.documentElement.dataset.theme === "night" ||
      (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    widget.current = window.turnstile.render(box.current, {
      sitekey: siteKey,
      theme: dark ? "dark" : "light",
      appearance: "interaction-only",
      "response-field-name": "cf-turnstile-response",
    });
    return () => {
      if (widget.current) window.turnstile?.remove(widget.current);
    };
  }, [ready, siteKey]);

  // After a failed submit the token is spent: get a fresh one.
  useEffect(() => {
    if (resetKey && widget.current) window.turnstile?.reset(widget.current);
  }, [resetKey]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        nonce={nonce}
        onReady={() => setReady(true)}
      />
      <div ref={box} />
    </>
  );
}
