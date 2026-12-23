import { Suspense } from "react";

import { FunLoading } from "@/components/loading/FunLoading";
import { HomeContent } from "./HomeContent";

export default function Home() {
  return (
    <Suspense fallback={<FunLoading />}>
      <HomeContent />
    </Suspense>
  );
}
