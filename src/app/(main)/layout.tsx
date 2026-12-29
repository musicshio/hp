import * as React from "react";
import Fog from "@/app/(main)/_components/fog";
import MainLayout from "@/app/(main)/_components/main-layout";

type LayoutProps = {
  children: React.ReactNode;
};
export default function Layout({ children }: LayoutProps) {
  return (
    <MainLayout>
      <Fog />
      {/* 最初に開いたときだけ、中身がゆっくり現れる。ページを移るときの入れ替えは template が受け持つ */}
      <main className="site-enter">{children}</main>
    </MainLayout>
  );
}
