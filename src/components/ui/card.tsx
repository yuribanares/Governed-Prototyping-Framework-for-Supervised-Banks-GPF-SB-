import * as React from "react";
import { cn } from "@/lib/utils";

/** White surface on the canvas. Depth from tone and a soft shadow; no border. */
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn("rounded-[28px] bg-surface shadow-1", className)} {...props} />;
}

export { Card };
