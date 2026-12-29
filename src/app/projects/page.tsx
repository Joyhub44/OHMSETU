import type { Metadata } from "next";
import { AI_MENTOR_ENABLED } from "@/lib/features";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui/primitives";
import { ProjectBrowser } from "./ProjectBrowser";

export const metadata: Metadata = { title: "Projects", description: "Practical electronics projects with BOMs, wiring, code and troubleshooting." };

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        title="Projects you can finish"
        description="Each one has a parts list with prices in rupees, wiring, code, the design maths and help for when it does not work."
      />
      <Container className="py-10">
        <ProjectBrowser />
        <p className="mt-10 text-muted">
          Have your own idea?{" "}
          {AI_MENTOR_ENABLED ? (
            <Link href="/mentor?mode=project" className="link">Generate a project draft</Link>
          ) : (
            <>
              <Link href="/services#student-projects" className="link">See how we can help with it</Link>. An <Link href="/mentor" className="link">AI project generator</Link> is planned.
            </>
          )}
        </p>
      </Container>
    </>
  );
}
