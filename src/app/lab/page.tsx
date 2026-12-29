import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/primitives";
import { Workbench } from "@/components/lab/Workbench";

export const metadata: Metadata = {
  title: "Virtual Lab",
  description: "Build circuits on a virtual breadboard and simulate them with a real circuit solver, multimeter and oscilloscope.",
};

export default function LabPage() {
  return (
    <div>
      <Container className="py-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-semibold text-heading sm:text-4xl">Virtual Lab</h1>
            <p className="text-muted">Choose a part, click two holes to place it, then join it up with wires. New here? Load an example first.</p>
          </div>
          <details className="max-w-xl text-sm text-muted">
            <summary className="cursor-pointer text-cyan-ohm">How the simulation works</summary>
            <p className="mt-2">
              Your breadboard is converted into a netlist (strips + wires = nodes) and solved with Modified Nodal Analysis. Diodes, LEDs and the NPN transistor use
              nonlinear device models solved by Newton–Raphson iteration; capacitors use backward-Euler time stepping. Values on the meters are computed, never animated.
              Current device library: resistors, LEDs, 1N4148 diode, 5.1 V Zener, capacitors, push buttons and a 2N2222A NPN. Op-amps, the 555, MOSFETs, AC sources and
              microcontrollers are planned (an ngspice WebAssembly backend is being evaluated for them).
            </p>
          </details>
        </div>
        <Suspense fallback={<p className="text-muted">Loading the lab…</p>}>
          <Workbench />
        </Suspense>
      </Container>
    </div>
  );
}
