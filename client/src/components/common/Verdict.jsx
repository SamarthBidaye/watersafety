import React from "react";
import { VERDICT_LABELS, speakSelectedVerdict } from "../../constants/text";

const BORDER_COLOR_CLASS = {
  green: "border-l-[6px] border-l-[#16a34a]",
  yellow: "border-l-[6px] border-l-[#eab308]",
  red: "border-l-[6px] border-l-[#dc2626]",
  grey: "border-l-[6px] border-l-[#6b7280]",
};

const REPORT_ISSUES = [
  { id: "smell", label: "Smell" },
  { id: "color", label: "Colour" },
  { id: "illness", label: "Illness" },
  { id: "other", label: "Other" },
];

export default function Verdict({ source, compact, onReport, statusMsg }) {
  if (!source) {
    return null;
  }

  const color = source.shownColor || "grey";
  const verdict = VERDICT_LABELS[color] || VERDICT_LABELS.grey;
  const testedText = source.lastTestedAt
    ? new Date(source.lastTestedAt).toLocaleDateString()
    : "Not tested yet";
  const hasReadings = typeof source.tds === "number" && typeof source.ph === "number";
  const reasons = Array.isArray(source.reasons) ? source.reasons : [];

  const borderClass = BORDER_COLOR_CLASS[color] || BORDER_COLOR_CLASS.grey;
  const containerClass = compact
    ? `rounded-lg border border-slate-200 bg-white p-3 ${borderClass}`
    : `mb-4 rounded-lg border border-slate-200 bg-white p-4 ${borderClass}`;

  return (
    <div className={containerClass}>
      <h3 className={compact ? "text-base font-bold text-slate-900" : "text-lg font-bold text-slate-900"}>
        {source.name}
      </h3>
      <div className="mb-1 text-xs text-slate-600">
        {source.type} - {source.village}
        {hasReadings ? ` | TDS: ${source.tds} ppm | pH: ${source.ph}` : ""}
      </div>
      <div className={compact ? "my-1 text-base font-bold" : "my-1.5 text-lg font-bold"}>
        {verdict.label}
      </div>
      <p className={compact ? "my-1 text-xs text-slate-700" : "my-1.5 text-sm text-slate-700"}>
        {verdict.advice}
      </p>
      {reasons.length > 0 && (
        <p className="my-1 text-xs font-semibold text-red-700">{reasons.join(" • ")}</p>
      )}
      <p className={compact ? "my-1 text-xs text-slate-500" : "my-1.5 text-sm text-slate-500"}>
        Last tested: {testedText}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => speakSelectedVerdict(source)}
          className="min-h-[44px] rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b3b48]"
        >
          Listen
        </button>
      </div>
      <div className="mt-3">
        <div className="text-xs font-semibold text-slate-700">Report a problem:</div>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {REPORT_ISSUES.map((issue) => (
            <button
              key={issue.id}
              type="button"
              onClick={() => onReport(issue.id)}
              className="min-h-[44px] rounded-lg bg-[#0f4c5c] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0b3b48]"
            >
              {issue.label}
            </button>
          ))}
        </div>
      </div>
      {statusMsg && <p className="mt-2 text-sm font-bold text-slate-800">{statusMsg}</p>}
    </div>
  );
}
