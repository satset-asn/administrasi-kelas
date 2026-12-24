"use client";

import type { ReactNode } from "react";
import { AppShell } from "./app-shell";
import { IdentityProvider } from "./identity-context";
import { ToastProvider } from "./toast";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <IdentityProvider>
        <AppShell>{children}</AppShell>
      </IdentityProvider>
    </ToastProvider>
  );
}
