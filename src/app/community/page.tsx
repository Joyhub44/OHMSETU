import type { Metadata } from "next";
import { CheckCircle2, Clock, MessagesSquare, Share2, Trophy, Users } from "lucide-react";
import { Badge, ButtonLink, Container, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Community", description: "What is available today and what is coming to the OHMSETU community." };

const AVAILABLE = [
  { icon: Share2, title: "Share circuits by link", desc: "Every Virtual Lab circuit can be shared as a link that opens it for anyone.", href: "/lab" },
  { icon: Trophy, title: "Game leaderboards", desc: "Top scores per game when this deployment is connected to Supabase.", href: "/play" },
];

const PLANNED = [
  { icon: Users, title: "Maker profiles & project showcases", desc: "Publish your builds with photos, BOMs and circuits others can open." },
  { icon: MessagesSquare, title: "Discussions & Q&A", desc: "Ask questions, answer others and earn reputation, with moderation tools." },
  { icon: Users, title: "Mentoring circles & clubs", desc: "School and college electronics clubs with shared progress and challenges." },
  { icon: Trophy, title: "Community challenges", desc: "Monthly build challenges judged by the community." },
];

export default function CommunityPage() {
  return (
    <>
      <PageHeader eyebrow="Community" title="Build together" description="OHMSETU's community features are being built in stages. Here is exactly what works today and what is planned." />
      <Container className="space-y-10 py-10">
        <section>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-heading">
            <CheckCircle2 className="h-5 w-5 text-emerald-ohm" /> Available now
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {AVAILABLE.map((a) => (
              <div key={a.title} className="card p-5">
                <a.icon className="h-6 w-6 text-cyan-ohm" />
                <p className="mt-3 font-semibold text-heading">{a.title}</p>
                <p className="mt-1 text-sm text-muted">{a.desc}</p>
                <ButtonLink href={a.href} variant="ghost" className="mt-3 px-0">
                  Open
                </ButtonLink>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-heading">
            <Clock className="h-5 w-5 text-warn" /> Planned (not yet available)
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {PLANNED.map((a) => (
              <div key={a.title} className="card p-5 opacity-80">
                <div className="flex items-center justify-between">
                  <a.icon className="h-6 w-6 text-muted" />
                  <Badge tone="muted">Planned</Badge>
                </div>
                <p className="mt-3 font-semibold text-heading">{a.title}</p>
                <p className="mt-1 text-sm text-muted">{a.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">The database schema already includes tables for posts and comments with row-level security, so these features can be switched on without a migration rewrite.</p>
        </section>
      </Container>
    </>
  );
}
