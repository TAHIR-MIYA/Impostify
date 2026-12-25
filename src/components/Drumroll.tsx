import { ReactNode, useEffect, useState } from "react";
import { Text } from "react-native";
import { Pop } from "@/components/Effects";
import { fx } from "@/services/fx";
import { COLORS } from "@/theme";

export function Drumroll({ children }: { children: ReactNode }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    fx("drum");
    const t = setTimeout(() => { setDone(true); fx("win"); }, 2400);
    return () => clearTimeout(t);
  }, []);
  if (done) return <>{children}</>;
  return <Pop><Text style={{ fontSize: 34, fontWeight: "900", textAlign: "center", color: COLORS.ink, paddingVertical: 80 }}>🥁 Unmasking…</Text></Pop>;
}
