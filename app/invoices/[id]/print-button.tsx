"use client";
export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="text-sm bg-white border border-gray-300 px-3 py-1.5 rounded-md font-medium hover:bg-gray-50 no-print"
    >
      Export PDF (print)
    </button>
  );
}
