// Magnetic Button — from 21st.dev (@mohammadshehadeh / Hirael <https://hirael.com/components/animation/magnetic-button>)
// MIT · Mohammad Shehadeh · https://github.com/MohammadShehadeh/hirael
// Adapted: default styling removed in favour of Pure Harvest `.btn` tokens.
"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { type HTMLMotionProps, motion, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

const MotionSlot = motion.create(Slot);
const SPRING = { stiffness: 200, damping: 15, mass: 0.1 };

interface MagneticButtonProps extends HTMLMotionProps<"button"> {
  /** Pull strength as a fraction of the cursor's distance from center. */
  strength?: number;
  /** Render the child element instead of a button (e.g. a link). */
  asChild?: boolean;
}

const MagneticButton = ({ className, strength = 0.35, asChild = false, ...props }: MagneticButtonProps) => {
  const reduced = useReducedMotion();
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  const Comp = asChild ? MotionSlot : motion.button;
  return (
    <Comp
      data-slot="magnetic-button"
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      style={{ x, y }}
      className={cn(!asChild && "btn btn-primary", className)}
      {...props}
    />
  );
};

export { MagneticButton };
export default MagneticButton;
