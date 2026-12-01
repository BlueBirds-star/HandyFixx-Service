"use client";

import { useCallback, useState } from "react";
import Script from "next/script";

declare global {
  interface Window {
    botpress?: {
      on: (eventName: string, callback: () => void) => void;
      open: () => void;
      close: () => void;
    };
  }
}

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

export function ChatbotLauncher() {
  const [injectReady, setInjectReady] = useState(false);
  const [chatReady, setChatReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [configFailed, setConfigFailed] = useState(false);

  const onConfigReady = useCallback(() => {
    if (!window.botpress) {
      setConfigFailed(true);
      return;
    }
    window.botpress.on("webchat:opened", () => setIsOpen(true));
    window.botpress.on("webchat:closed", () => setIsOpen(false));
    setChatReady(true);
  }, []);

  if (!isAllowedConfigUrl(configUrl) || configFailed) return null;

  return <>
    <Script src={injectUrl} strategy="afterInteractive" onReady={() => setInjectReady(true)} onError={() => setConfigFailed(true)} />
    {injectReady && <Script src={configUrl} strategy="afterInteractive" onReady={onConfigReady} onError={() => setConfigFailed(true)} />}
    {chatReady && <button
      id="handyfix-chat-toggle"
      className={`chatbot-launcher${isOpen ? " is-open" : ""}`}
      type="button"
      aria-label={isOpen ? "Close HandyFix chatbot" : "Open HandyFix chatbot"}
      aria-expanded={isOpen}
      title={isOpen ? "Close chat" : "Chat with HandyFix"}
      onClick={() => isOpen ? window.botpress?.close() : window.botpress?.open()}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 5.5h14A2.5 2.5 0 0 1 21.5 8v8a2.5 2.5 0 0 1-2.5 2.5h-8l-5 3v-3.2A2.5 2.5 0 0 1 3.5 16V8A2.5 2.5 0 0 1 5 5.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M8 11h8M8 14.5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </button>}
  </>;
}
