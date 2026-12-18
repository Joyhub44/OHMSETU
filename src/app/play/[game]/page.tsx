import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GAMES, getGame } from "@/lib/games/catalog";
import { Container, PageHeader } from "@/components/ui/primitives";
import { GameShell } from "@/components/games/GameShell";

export function generateStaticParams() {
  return GAMES.map((g) => ({ game: g.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const { game } = await params;
  const g = getGame(game);
  return { title: g ? g.title : "Game", description: g?.tagline };
}

async function ShellFromParams({ gameId, searchParams }: { gameId: string; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return <GameShell gameId={gameId} daily={sp.daily === "1"} />;
}

export default async function GamePage({
  params,
  searchParams,
}: {
  params: Promise<{ game: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { game } = await params;
  const g = getGame(game);
  if (!g) notFound();
  return (
    <>
      <PageHeader eyebrow="OHMSETU Play" title={g.title} description={g.tagline} />
      <Container className="py-10">
        <Suspense fallback={<div className="card h-96 animate-pulse" aria-busy="true" />}>
          <ShellFromParams gameId={g.id} searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}
