import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "elevenlabs-convai": DetailedHTMLProps<
        HTMLAttributes<HTMLElement> & {
          "agent-id": string;
          "branch-id"?: string;
          variant?: "expanded" | "minimal";
        },
        HTMLElement
      >;
    }
  }
}

export {};
