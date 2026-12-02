"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PrivacyPolicySections } from "@/components/privacy-policy-content";

type Choice = "accept" | "decline";

export function RequestPrivacyModal({ children }: { children: ReactNode }) {
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState<Choice | null>(null);
  const [error, setError] = useState("");
  const acceptButtonRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  const choose = useCallback(async (choice: Choice) => {
    setBusy(choice);
    setError("");
    try {
      const response = await fetch("/api/privacy-choice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice }),
      });
      const result = (await response.json()) as { destination?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Your choice could not be saved.");
      if (choice === "accept") {
        setAccepted(true);
        setBusy(null);
      } else {
        router.push(result.destination ?? "/");
      }
    } catch (issue) {
      if (choice === "decline") {
        router.push("/");
        return;
      }
      setError(issue instanceof Error ? issue.message : "Your choice could not be saved. Please try again.");
      setBusy(null);
    }
  }, [router]);

  useEffect(() => {
    if (accepted) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    acceptButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && busy === null) {
        event.preventDefault();
        void choose("decline");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [accepted, busy, choose]);

  return (
    <>
      <div aria-hidden={!accepted} inert={!accepted}>
        {children}
      </div>
      {!accepted && (
        <div className="privacy-modal-backdrop" role="presentation">
          <section
            className="privacy-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-modal-title"
            aria-describedby="privacy-modal-intro"
          >
            <header className="privacy-modal__header">
              <div>
                <p className="eyebrow">Before you continue</p>
                <h2 id="privacy-modal-title">Privacy Policy</h2>
                <p className="privacy-page__updated" id="privacy-modal-intro">
                  HandyFix Services · Nigeria — Please review and accept our Privacy Policy to continue to the request form.
                </p>
              </div>
              <button
                className="privacy-modal__close"
                type="button"
                aria-label="Decline and return home"
                disabled={busy !== null}
                onClick={() => void choose("decline")}
              >
                ×
              </button>
            </header>
            <div className="privacy-modal__body">
              <div className="privacy-page__content privacy-modal__policy-copy">
                <PrivacyPolicySections />
              </div>
            </div>
            <footer className="privacy-modal__footer">
              {error && <p className="enquiry-form__error" role="alert">{error}</p>}
              <div className="privacy-decision__actions">
                <button
                  ref={acceptButtonRef}
                  className="button button--primary"
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void choose("accept")}
                >
                  {busy === "accept" ? "Continuing…" : "Accept and continue"}
                </button>
                <button
                  className="privacy-decision__decline"
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void choose("decline")}
                >
                  {busy === "decline" ? "Returning…" : "Decline and return home"}
                </button>
              </div>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
