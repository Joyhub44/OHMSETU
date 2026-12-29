import type { Metadata } from "next";
import { SERVICES } from "@/data/services";
import { CONTACT } from "@/data/contact";
import { EnquiryButton } from "@/components/services/EnquiryButton";
import { JourneyTrack, SERVICE_STYLE } from "@/components/services/ServiceVisuals";
import { TaranggLink } from "@/components/layout/TaranggLink";
import { ButtonLink, Container, PageHeader, chip } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Services",
  description: "Student projects, ideation, circuit and PCB design, 3D design and printing, and software: OHMSETU helps you go from idea to final product.",
};

export default function ServicesPage() {
  const open = Boolean(CONTACT.whatsapp || CONTACT.email);
  return (
    <>
      <PageHeader
        eyebrow="OHMSETU Services"
        title={<>From first idea to <span className="text-gradient">final product</span>.</>}
        description="Bring a rough idea, a college project or a half-finished board. Take the whole journey with us, or only the step you need."
      />
      <Container className="space-y-16 py-12">
        <section aria-labelledby="journey">
          <h2 id="journey" className="font-[family-name:var(--font-display)] text-2xl font-bold text-heading">How an idea becomes a product</h2>
          <div className="mt-8">
            <JourneyTrack />
          </div>
        </section>

        <section aria-labelledby="services">
          <h2 id="services" className="font-[family-name:var(--font-display)] text-2xl font-bold text-heading">What we can help with</h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {SERVICES.map((s) => {
              const { icon: Icon, tone } = SERVICE_STYLE[s.id];
              return (
                <li key={s.id} id={s.id} className="card accent-top flex scroll-mt-24 flex-col p-6" style={{ ...chip(tone), ["--accent" as string]: "var(--chip)" }}>
                  <span className="icon-chip h-11 w-11 rounded-xl" aria-hidden>
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold text-heading">{s.name}</h3>
                  <p className="text-sm font-medium text-[var(--chip)]">{s.tagline}</p>
                  <p className="mt-2 text-sm text-muted">{s.summary}</p>
                  <ul className="mt-4 space-y-1.5 text-sm text-ink">
                    {s.covers.map((c) => (
                      <li key={c} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--chip)]" aria-hidden />
                        {c}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 flex-1 text-sm text-muted">
                    <span className="font-semibold text-ink">To start, tell us:</span> {s.bring}
                  </p>
                  {open && <EnquiryButton topic={s.name} className="mt-5" />}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card flex flex-wrap items-center justify-between gap-6 p-8">
          <div className="max-w-2xl">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-heading">Need something that is not listed?</h2>
            <p className="mt-2 text-muted">
              {open
                ? "If it involves electronics, code or a 3D printed part, ask. We will tell you if we can help."
                : "Enquiries open soon, and contact details will appear here. Until then, follow Tarangg for news."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {open ? <EnquiryButton topic="Something else" label="Tell us your idea" /> : <TaranggLink />}
            <ButtonLink href="/workshops" variant="secondary">School and college workshops</ButtonLink>
          </div>
        </section>
      </Container>
    </>
  );
}
