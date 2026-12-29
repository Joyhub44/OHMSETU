import { MessageCircle } from "lucide-react";
import { enquiryLink } from "@/data/contact";

/** Starts an enquiry. Shows plain text, not a dead button, while no contact details are set. */
export function EnquiryButton({ topic, label = "Ask about this", className = "" }: { topic: string; label?: string; className?: string }) {
  const href = enquiryLink(topic);
  if (!href) return <p className={`text-sm text-muted ${className}`}>Enquiries open soon</p>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`btn-primary inline-flex w-fit items-center justify-center gap-2 rounded-lg px-5 min-h-11 text-[0.95rem] font-semibold ${className}`}>
      <MessageCircle className="h-4 w-4" aria-hidden /> {label}
      <span className="sr-only">: {topic} (opens in a new tab)</span>
    </a>
  );
}
