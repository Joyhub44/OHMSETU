import { ButtonLink, Container } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-mono text-sm text-cyan-ohm">404 · open circuit</p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold text-heading">This page is not connected.</h1>
      <p className="mt-3 text-muted">The link may be broken or the page may have moved.</p>
      <div className="mt-8 flex justify-center gap-3">
        <ButtonLink href="/">Go home</ButtonLink>
        <ButtonLink href="/search" variant="secondary">
          Search
        </ButtonLink>
      </div>
    </Container>
  );
}
