"use client";

import { useCallback, useState } from "react";
import Script from "next/script";
import Image from "next/image";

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

function isAllowedConfigUrl(value: string | undefined): value is string {
  if (!value) return false;

  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "files.bpcontent.cloud";
  } catch {
    return false;
  }
}

const safeConfigUrl = isAllowedConfigUrl(configUrl) ? configUrl : undefined;

export function ChatbotLauncher() {
  const [injectReady, setInjectReady] = useState(false);
  const [chatReady, setChatReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [configFailed, setConfigFailed] = useState(false);

  const onConfigReady = useCallback(() => {
    if (!window.botpress) return;

    window.botpress.on("webchat:opened", () => setIsOpen(true));
    window.botpress.on("webchat:closed", () => setIsOpen(false));
    setChatReady(true);
  }, []);

  if (!safeConfigUrl || configFailed) return null;

  return (
    <>
      <Script
        src={injectUrl}
        strategy="afterInteractive"
        onReady={() => setInjectReady(true)}
        onError={() => setConfigFailed(true)}
      />
      {injectReady && (
        <Script
          src={safeConfigUrl}
          strategy="afterInteractive"
          onReady={onConfigReady}
          onError={() => setConfigFailed(true)}
        />
      )}
      <button
        id="handyfix-chat-toggle"
        className={`chatbot-launcher${isOpen ? " is-open" : ""}`}
        type="button"
        aria-label={isOpen ? "Close HandyFix chat" : "Open HandyFix chat"}
        aria-expanded={isOpen}
        aria-disabled={!chatReady}
        disabled={!chatReady}
        onClick={() => {
          if (isOpen) window.botpress?.close();
          else window.botpress?.open();
        }}
      >
        <span className="chatbot-launcher__label" aria-hidden="true">
          HandyFix ChatBot
        </span>
        <span className="chatbot-launcher__icon" aria-hidden="true">
          {isOpen ? (
            "×"
          ) : (
            <Image
              src="/images/brand/handyfix-house-mark.png"
              alt=""
              width={38}
              height={38}
              className="chatbot-launcher__mark"
            />
          )}
        </span>
      </button>
    </>
  );
}
