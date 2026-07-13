"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";

import {
  TURNSTILE_ACTION,
  TURNSTILE_TEST_ACTION,
} from "@/lib/security/turnstile-config";

const DEVELOPMENT_TEST_SITE_KEY = "1x00000000000000000000AA";
const configuredSiteKey =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
const siteKey =
  configuredSiteKey ||
  (process.env.NODE_ENV !== "production" ? DEVELOPMENT_TEST_SITE_KEY : "");
const action =
  siteKey === DEVELOPMENT_TEST_SITE_KEY
    ? TURNSTILE_TEST_ACTION
    : TURNSTILE_ACTION;

type TurnstileApi = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      appearance: "interaction-only";
      theme: "auto";
      size: "flexible";
      retry: "auto";
      "refresh-expired": "auto";
      "response-field": false;
      callback: (token: string) => void;
      "error-callback": () => void;
      "expired-callback": () => void;
      "timeout-callback": () => void;
    },
  ): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type Props = {
  onToken: (token: string | null) => void;
  resetSignal: number;
};

export function TurnstileCheck({ onToken, resetSignal }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  const [status, setStatus] = useState<
    "loading" | "ready" | "error" | "unavailable"
  >(siteKey ? "loading" : "unavailable");

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  const renderWidget = useCallback(() => {
    if (!siteKey || !containerRef.current || !window.turnstile) return;
    if (widgetIdRef.current) return;

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      action,
      appearance: "interaction-only",
      theme: "auto",
      size: "flexible",
      retry: "auto",
      "refresh-expired": "auto",
      "response-field": false,
      callback(token) {
        setStatus("ready");
        onTokenRef.current(token);
      },
      "error-callback"() {
        setStatus("error");
        onTokenRef.current(null);
      },
      "expired-callback"() {
        setStatus("loading");
        onTokenRef.current(null);
      },
      "timeout-callback"() {
        setStatus("error");
        onTokenRef.current(null);
      },
    });
  }, []);

  useEffect(() => {
    if (!widgetIdRef.current || !window.turnstile) return;
    setStatus("loading");
    onTokenRef.current(null);
    window.turnstile.reset(widgetIdRef.current);
  }, [resetSignal]);

  useEffect(
    () => () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
    },
    [],
  );

  const message =
    status === "ready"
      ? "Security check complete."
      : status === "error"
        ? "The security check couldn't finish. Please wait a moment and retry."
        : status === "unavailable"
          ? "The security check is unavailable. Please try again later."
          : "Running a quiet security check…";

  return (
    <div
      className="min-h-16 rounded-lg border border-border/70 bg-muted/30 px-3 py-2"
      aria-live="polite"
    >
      {siteKey && (
        <Script
          id="cloudflare-turnstile"
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={renderWidget}
          onError={() => {
            setStatus("error");
            onTokenRef.current(null);
          }}
        />
      )}
      <div ref={containerRef} />
      <p
        className={
          status === "error" || status === "unavailable"
            ? "text-xs text-destructive"
            : "text-xs text-muted-foreground"
        }
        role={status === "error" || status === "unavailable" ? "alert" : "status"}
      >
        {message}
      </p>
    </div>
  );
}
