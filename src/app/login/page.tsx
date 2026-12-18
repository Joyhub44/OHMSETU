import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/primitives";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", description: "Sign in or create a free OHMSETU account to sync your progress." };

export default function LoginPage() {
  return (
    <Container className="flex justify-center py-16">
      <Suspense fallback={<div className="card h-96 w-full max-w-md animate-pulse" />}>
        <LoginForm />
      </Suspense>
    </Container>
  );
}
