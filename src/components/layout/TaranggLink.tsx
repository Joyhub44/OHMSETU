import { SquarePlay } from "lucide-react";

export const TARANGG_URL = "https://www.youtube.com/@tarangg.bharat";

/** Link to Tarangg, the YouTube channel behind OHMSETU. */
export function TaranggLink({ className = "" }: { className?: string }) {
  return (
    <a
      href={TARANGG_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-navy-900 px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-danger/60 ${className}`}
    >
      <SquarePlay className="h-5 w-5 text-danger" aria-hidden />
      Tarangg on YouTube
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
