import type { Metadata } from "next";
import { TaranggLink } from "@/components/layout/TaranggLink";
import { Container, PageHeader } from "@/components/ui/primitives";
import { UPDATES_CHECKED, formatUpdateDate } from "@/data/updates";
import { UpdatesBrowser } from "./UpdatesBrowser";

export const metadata: Metadata = {
  title: "Hardware updates",
  description: "New and upcoming development boards, microcontrollers and sensors, with dates and links to the original announcements.",
};

export default function UpdatesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Hardware updates"
        title="New boards, chips and sensors"
        description="What has just launched and what is on the way, in plain language. Every entry is dated and links to its source."
      >
        <TaranggLink />
      </PageHeader>
      <Container className="py-10">
        <UpdatesBrowser />
        <p className="mt-8 text-xs text-muted">
          Availability and prices were last checked on {formatUpdateDate(UPDATES_CHECKED)} and can change. Confirm with the maker before you buy, and use the official datasheet for design values.
        </p>
      </Container>
    </>
  );
}
