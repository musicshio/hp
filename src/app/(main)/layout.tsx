import * as React from "react";
import Fog from "@/app/(main)/_components/fog";
import Main from "@/app/(main)/_components/main";
import MainLayout from "@/app/(main)/_components/main-layout";

type LayoutProps = {
  children: React.ReactNode;
};
export default function Layout({ children }: LayoutProps) {
  return (
    <MainLayout>
      <Fog />
      <Main>{children}</Main>
    </MainLayout>
  );
}
