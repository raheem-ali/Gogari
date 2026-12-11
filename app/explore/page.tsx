import { Suspense } from "react";
import Explore from "@/components/gogari/Explore";

export const metadata = { title: "Explore" };

export default function Page() {
  return (
    <Suspense>
      <Explore />
    </Suspense>
  );
}
