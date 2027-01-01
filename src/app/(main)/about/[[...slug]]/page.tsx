import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import VerticalSlides, { VerticalSlidesProps } from "@/app/(main)/about/_components/VerticalSlides";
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
    title: slug ? titles[slug[0]] ?? "404" : "About",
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
    case undefined:
      initialSlide = "hero";
      break;
    default:
      notFound();
  }

  return <VerticalSlides initialSlide={initialSlide} source={await readOwnSource()} />;
}
