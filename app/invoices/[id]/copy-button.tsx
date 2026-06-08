"use client";
import { useState } from "react";

export default function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="text-sm bg-white border border-gray-300 px-3 py-1.5 rounded-md font-medium hover:bg-gray-50"
    >
      {copied ? "Copied!" : label}
    </button>
  );
}
