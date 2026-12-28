import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import AboutSlides from "@/app/(main)/about/_components/about";
import type { VerticalSlidesProps } from "@/app/(main)/about/_components/VerticalSlides";
import { readOwnSource } from "./own-source";

type AboutProps = {
  params: Promise<{ slug?: string[] }>;
};
export const generateStaticParams = () =>
  [[], ["thoughts"], ["engineering"], ["music"], ["design"]].map((slug) => ({ slug }));

const titles: Record<string, string> = {
  thoughts: "Thoughts",
  engineering: "Engineering",
  music: "Music",
  design: "Design",
};

export async function generateMetadata({ params }: AboutProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: titles[slug?.at(0) ?? ""] ?? "About",
    description: "アカデミアと社会の隙間に落っこちた曖昧なアーティストです。",
  };
}

export default async function About({ params }: AboutProps) {
  const { slug } = await params;

  let initialSlide: VerticalSlidesProps["initialSlide"];

  switch (slug?.at(0)) {
    case "thoughts":
      initialSlide = "thoughts";
      break;
    case "web":
      permanentRedirect("/about/engineering");
    case "engineering":
      initialSlide = "engineering";
      break;
    case "music":
      initialSlide = "music";
      break;
    case "design":
      initialSlide = "design";
      break;
    default:
      initialSlide = "hero";
      break;
  }

  return <AboutSlides initialSlide={initialSlide} source={await readOwnSource()} />;
}
