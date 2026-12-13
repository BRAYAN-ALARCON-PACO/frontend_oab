"use client";

import { Toaster } from "react-hot-toast";

export function AppToaster() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        className:
          "text-sm! bg-card! text-foreground! border! border-border! shadow-lg!",
        duration: 4500,
      }}
    />
  );
}