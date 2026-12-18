import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";

export default function FeedLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <>
      {children}
      <Suspense>
        <BottomNav />
      </Suspense>
    </>
  );
}
