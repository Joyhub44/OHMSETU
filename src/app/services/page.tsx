import type { Metadata } from "next";
import { SERVICES } from "@/data/services";
import { CONTACT } from "@/data/contact";
import { EnquiryButton } from "@/components/services/EnquiryButton";
import { JourneyTrack, SERVICE_ICON } from "@/components/services/ServiceVisuals";
import { TaranggLink } from "@/components/layout/TaranggLink";
import { ButtonLink, Container } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Services",
  description: "Student projects, ideation, circuit and PCB design, 3D design and printing, and software: OHMSETU helps you go from a problem to a finished product.",
};

export default function ServicesPage() {
  const open = Boolean(CONTACT.whatsapp || CONTACT.email);
  return (
    <>
      <section className="slab">
        <Container className="py-12 sm:py-16">
          <h1 className="font-display max-w-3xl text-4xl font-semibold leading-[1.05] text-heading sm:text-6xl">From a real problem to a working solution</h1>
          <p className="mt-4 max-w-2xl text-lg">Bring a problem, a rough idea, a college project or a half-finished board. Take the whole journey with us, or only the step you need.</p>
          <h2 className="sr-only">How a problem becomes a solution</h2>
          <div className="mt-12">
            <JourneyTrack />
          </div>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        <h2 className="font-display text-3xl font-semibold text-heading sm:text-4xl">What we can help with</h2>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {SERVICES.map((s) => {
            const Icon = SERVICE_ICON[s.id];
            return (
              <li key={s.id} id={s.id} className="grid gap-x-12 gap-y-5 py-8 target:bg-navy-850 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]">
                <div className="flex gap-4">
                  <Icon className="mt-1 h-7 w-7 shrink-0 text-cyan-ohm" strokeWidth={1.75} aria-hidden />
                  <div>
                    <h3 className="font-display text-2xl font-semibold leading-tight text-heading">{s.name}</h3>
                    <p className="mt-2 text-muted">{s.summary}</p>
                  </div>
                </div>
                <div className="pl-11 lg:pl-0">
                  <p className="text-sm font-medium text-heading">What it covers</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-ink">
                    {s.covers.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div className="pl-11 lg:pl-0">
                  <p className="text-sm font-medium text-heading">To start, tell us</p>
                  <p className="mt-2 text-muted">{s.bring}</p>
                  {open && <EnquiryButton topic={s.name} className="mt-4" />}
                </div>
              </li>
            );
          })}
        </ul>

        <section className="mt-14 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold text-heading">Need something that is not listed?</h2>
            <p className="mt-2 text-muted">
              {open
                ? "If it involves electronics, code or a 3D printed part, ask. We will tell you if we can help."
                : "Enquiries open soon, and contact details will appear here. Until then, follow Tarangg for news."}
            </p>
            {CONTACT.email && (
              <p className="mt-2 text-muted">
                You can also write to{" "}
                <a href={`mailto:${CONTACT.email}`} className="font-medium text-cyan-ohm underline underline-offset-4">
                  {CONTACT.email}
                </a>
              </p>
            )}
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
