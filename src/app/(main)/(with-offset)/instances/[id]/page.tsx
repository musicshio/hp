import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { instances } from "@/app/(main)/(with-offset)/instances/data";

/** 画面が出るのは作品が見つからないときだけ */
export const metadata: Metadata = { title: "404" };

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const instance = instances.find((instance) => instance.id === id);
  if (!instance) {
    notFound();
  }
  redirect(instance.url);
}
