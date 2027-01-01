import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "404" };

/** どのページにも当たらない URL をここで受け、ヘッダーと霧のある 404 を出す */
export default function Page() {
  notFound();
}
