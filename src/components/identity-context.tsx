"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "@/lib/client";
import type { ClassIdentity } from "@/lib/types";

type IdentityContextValue = {
  identity: ClassIdentity | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

const IdentityContext = createContext<IdentityContextValue>({
  identity: null,
  loading: true,
  refresh: async () => undefined,
});

export function IdentityProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<ClassIdentity | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await api<ClassIdentity>("/api/identity");
    setIdentity(data);
  }, []);

  useEffect(() => {
    refresh()
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [refresh]);

  const value = useMemo(
    () => ({ identity, loading, refresh }),
    [identity, loading, refresh],
  );

  return (
    <IdentityContext.Provider value={value}>{children}</IdentityContext.Provider>
  );
}

export function useIdentity() {
  return useContext(IdentityContext);
}
