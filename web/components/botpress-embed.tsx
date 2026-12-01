"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

const injectUrl = "https://cdn.botpress.cloud/webchat/v5.0/inject.js";
const configUrl = process.env.NEXT_PUBLIC_BOTPRESS_CONFIG_SCRIPT_URL?.trim()
  || "https://files.bpcontent.cloud/2026/11/25/01/20261125010026-Y8H1N0ZF.js";

function isAllowedConfigUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "files.bpcontent.cloud";
  } catch {
    return false;
  }
}

export function BotpressEmbed() {
  const [injectReady, setInjectReady] = useState(false);
  const [configFailed, setConfigFailed] = useState(false);

  useEffect(() => {
    if (!injectReady) return;

    type BotpressApi = {
      config?: (options: { configuration: { color: string } }) => void;
      on?: (event: string, callback: () => void) => (() => void) | void;
    };

    const botpress = (window as Window & { botpress?: BotpressApi }).botpress;
    if (!botpress) return;

    const updateLauncherColor = () => {
      botpress.config?.({
        configuration: {
          // Keep the launcher in the site accent when dark mode is active,
          // and return to Botpress's default blue in light mode.
          color: document.documentElement.classList.contains("dark") ? "#0f766e" : "#3276EA",
        },
      });
    };

    const unsubscribe = botpress.on?.("webchat:initialized", updateLauncherColor);
    const themeObserver = new MutationObserver(updateLauncherColor);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      themeObserver.disconnect();
      unsubscribe?.();
    };
  }, [injectReady]);

  if (!isAllowedConfigUrl(configUrl) || configFailed) return null;

  return <>
    <Script src={injectUrl} strategy="afterInteractive" onReady={() => setInjectReady(true)} onError={() => setConfigFailed(true)} />
    {injectReady && <Script src={configUrl} strategy="afterInteractive" onError={() => setConfigFailed(true)} />}
  </>;
}
