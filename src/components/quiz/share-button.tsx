"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n/translate";

export function ShareButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const full = `${text}\n${window.location.origin}`;
    if (navigator.share) {
      try {
        await navigator.share({ text: full });
        return;
      } catch {
        // abgebrochen → auf Kopieren ausweichen
      }
    }
    await navigator.clipboard.writeText(full);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button size="lg" onClick={share}>
      {copied ? t("result.copied") : t("result.share")}
    </Button>
  );
}
