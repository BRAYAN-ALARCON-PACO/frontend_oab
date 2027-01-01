"use client";

import { useSyncExternalStore } from "react";
import { Toaster, type ToastPosition } from "react-hot-toast";

function useToastPosition(): ToastPosition {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(min-width: 1024px)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () =>
      window.matchMedia("(min-width: 1024px)").matches
        ? "top-right"
        : "bottom-center",
    () => "top-right",
  );
}

export function AppToaster() {
  const position = useToastPosition();
  const esEscritorio = position === "top-right";

  return (
    <div aria-live="polite">
      <Toaster
        position={position}
        containerClassName={
          esEscritorio
            ? "!top-[4.5rem] lg:!top-[4.75rem]"
            : "pb-[max(1rem,env(safe-area-inset-bottom))]"
        }
        containerStyle={{ zIndex: 9999 }}
        toastOptions={{
          className:
            "text-sm! bg-card! text-foreground! border! border-border! shadow-lg!",
        }}
      />
    </div>
  );
}