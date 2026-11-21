"use client";

import { PulseLoader } from "react-spinners";
import type { LoadingStateProps } from "@/types/ui";

export function LoadingState({ label = "Loading..." }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <PulseLoader
        size={10}
        color="currentColor"
        className="text-muted-foreground"
      />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
