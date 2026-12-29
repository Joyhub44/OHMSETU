import Image from "next/image";
import type { Kit } from "@/data/kits";

/** What each picture in public/kits shows. The pictures are 3D renders of parts listed in the kit. */
export const KIT_IMAGE_ALT: Record<string, string> = {
  beginner: "OHMSETU Foundations Kit box with a breadboard, Uno board, multimeter, jumper wires, resistors, LEDs and a relay module in front",
  intermediate: "OHMSETU Analog & Embedded Kit box with an LCD, ESP32 board, water pump, soil moisture sensor, ultrasonic sensor and ICs in front",
  advanced: "OHMSETU Power & Systems Kit box with a load cell, ESP32 board, voltage converter modules, inductors and perfboard in front",
  professional: "OHMSETU Design Practice Kit box with an STM32 Nucleo board, logic analyser, heatsinks, SMD practice board and tweezers in front",
};

export const KIT_IMAGE_NOTE = "Pictures are 3D product renders. They show a selection of the parts, and the final packaging and parts may look different.";

export function KitImage({ kit, sizes, preload = false, className = "" }: { kit: Kit; sizes: string; preload?: boolean; className?: string }) {
  return <Image src={`/kits/${kit.slug}.webp`} alt={KIT_IMAGE_ALT[kit.slug]} width={1600} height={1200} sizes={sizes} preload={preload} className={`h-auto w-full ${className}`} />;
}
