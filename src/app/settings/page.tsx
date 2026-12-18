import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui/primitives";
import { SettingsPanel } from "./SettingsPanel";

export const metadata: Metadata = { title: "Settings", description: "Account, profile, data and subscription settings." };

export default function SettingsPage() {
  return (
    <>
      <PageHeader eyebrow="Settings" title="Settings" description="Manage your account, profile, data and plan." />
      <Container className="py-10">
        <SettingsPanel />
      </Container>
    </>
  );
}
