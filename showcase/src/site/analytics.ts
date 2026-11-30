"use client";

import type { PostHog } from "posthog-js";

// PostHog Cloud EU without cookies or localStorage (persistence: "memory"), so there's nothing to
// consent to. Off unless NEXT_PUBLIC_POSTHOG_KEY is set at build time. Pageviews carry the URL, so
// ?utm_source=linkedin&utm_campaign=p1 links show up per post. The SDK is loaded lazily once the
// page is idle, so it stays off the critical path.
const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com";

let client: Promise<PostHog> | null = null;

function whenIdle(fn: () => void) {
  if ("requestIdleCallback" in window) window.requestIdleCallback(fn, { timeout: 4000 });
  else setTimeout(fn, 2000);
}

export function initAnalytics() {
  if (client || !key || typeof window === "undefined") return;
  client = new Promise<PostHog>((resolve, reject) =>
    whenIdle(() => {
      import("posthog-js")
        .then(({ default: posthog }) => {
          posthog.init(key, {
            api_host: host,
            persistence: "memory",
            person_profiles: "never",
            autocapture: false,
            capture_pageview: true,
            capture_pageleave: true,
            disable_session_recording: true,
            disable_surveys: true,
          });
          resolve(posthog);
        })
        .catch(reject);
    }),
  );
  client.catch(() => {
    // Analytics must never break the page.
  });
}

export type AnalyticsEvent = "cta_click" | "lens_click";

/** Events fired before the SDK has loaded wait on the init promise. */
export function track(event: AnalyticsEvent, props?: Record<string, unknown>) {
  client
    ?.then((posthog) => posthog.capture(event, props))
    .catch(() => {
      // Analytics must never break the page.
    });
}
