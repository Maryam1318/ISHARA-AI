import { useState } from "react";
import { Check, Copy } from "lucide-react";
import Button from "./Button";
import StatusBadge from "./StatusBadge";

/** Shows the English + Urdu result returned by POST /api/translate. */
export default function TranslationOutput({ result }) {
  const [copied, setCopied] = useState("");
  if (!result) return null;

  const isMock = String(result.model_name || "").startsWith("mock");
  const confidence = Number.isFinite(result.confidence)
    ? `${Math.round(result.confidence * 100)}% confidence`
    : "";

  function copy(label, text) {
    if (!text || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(label);
        window.setTimeout(() => setCopied(""), 2000);
      })
      .catch(() => {});
  }

  const rows = [
    { key: "en", label: "English", text: result.text_en, dir: "ltr", lang: "en" },
    { key: "ur", label: "اردو (Urdu)", text: result.text_ur, dir: "rtl", lang: "ur" },
  ];

  return (
    <section
      aria-label="Translation result"
      aria-live="polite"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--ds-space-4)",
        padding: "var(--ds-space-5)",
        border: "1px solid var(--ds-border-divider)",
        borderRadius: "var(--ds-radius-md)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "var(--ds-space-3)",
        }}
      >
        <h3 className="ds-h3">Translation</h3>
        <div style={{ display: "flex", gap: "var(--ds-space-2)", flexWrap: "wrap" }}>
          <StatusBadge status="Completed" tone="success" />
          {isMock && <StatusBadge status="Demo recognizer" tone="warning" />}
        </div>
      </div>

      {rows.map((row) => (
        <div key={row.key}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "var(--ds-space-3)",
              marginBlockEnd: "var(--ds-space-2)",
            }}
          >
            <strong className="ds-caption">{row.label}</strong>
            <Button variant="secondary" size="sm" onClick={() => copy(row.key, row.text)}>
              {copied === row.key ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
              <span>{copied === row.key ? "Copied" : "Copy"}</span>
            </Button>
          </div>
          <p className="ds-body-l" dir={row.dir} lang={row.lang}>
            {row.text}
          </p>
        </div>
      ))}

      {(confidence || isMock) && (
        <p className="ds-caption" style={{ color: "var(--ds-text-muted)" }}>
          {confidence}
          {isMock
            ? `${confidence ? " · " : ""}Sample output: the real PSL model is not connected yet.`
            : ""}
        </p>
      )}
    </section>
  );
}
