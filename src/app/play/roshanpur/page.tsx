import type { Metadata } from "next";
import { Game } from "./Game";

export const metadata: Metadata = {
  title: "Roshanpur",
  description: "A story game about electricity. Bring the lights back to a dark town, one working circuit at a time.",
};

export default function RoshanpurPage() {
  return <Game />;
}
