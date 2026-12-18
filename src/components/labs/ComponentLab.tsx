"use client";

import type { LabKey } from "@/data/types";
import { CapacitorLab, InductorLab, PotentiometerLab, ResistorLab } from "./PassiveLabs";
import { BjtLab, DiodeLab, LedLab, MosfetLab, SwitchLab, ZenerLab } from "./SemiconductorLabs";
import { DhtLab, Lm317Lab, Lm35Lab, LdrLab, LogicLab, McuPinsLab, OpAmpLab, RegulatorLab, RelayLab, Timer555Lab, UltrasonicLab } from "./IcLabs";

const LABS: Record<LabKey, () => React.ReactElement> = {
  resistor: ResistorLab,
  potentiometer: PotentiometerLab,
  capacitor: CapacitorLab,
  inductor: InductorLab,
  diode: DiodeLab,
  zener: ZenerLab,
  led: LedLab,
  bjt: BjtLab,
  mosfet: MosfetLab,
  opamp: OpAmpLab,
  timer555: Timer555Lab,
  regulator: RegulatorLab,
  lm317: Lm317Lab,
  logic: LogicLab,
  lm35: Lm35Lab,
  ldr: LdrLab,
  "mcu-pins": McuPinsLab,
  relay: RelayLab,
  ultrasonic: UltrasonicLab,
  dht: DhtLab,
  switch: SwitchLab,
};

export function ComponentLab({ lab }: { lab: LabKey }) {
  const Lab = LABS[lab];
  return <Lab />;
}
