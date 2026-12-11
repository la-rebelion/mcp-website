import type { ReactNode } from "react";
import ConsentBanner from "@site/src/marketing/ConsentBanner";

export default function Root({ children }: { children: ReactNode }) {
  return <>{children}<ConsentBanner /></>;
}
