"use client";

import { useState } from "react";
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

  if (!isAllowedConfigUrl(configUrl) || configFailed) return null;

  return <>
    <Script src={injectUrl} strategy="afterInteractive" onReady={() => setInjectReady(true)} onError={() => setConfigFailed(true)} />
    {injectReady && <Script src={configUrl} strategy="afterInteractive" onError={() => setConfigFailed(true)} />}
  </>;
}
