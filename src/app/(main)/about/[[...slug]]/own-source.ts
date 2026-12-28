import { readFile } from "node:fs/promises";
import path from "node:path";
import type { OwnSource } from "@/app/(main)/about/_components/web-engineer/own-code";

const read = (file: string) => readFile(file, "utf8").catch(() => "");

export async function readOwnSource(): Promise<OwnSource> {
  const root = path.join(process.cwd(), "src/app/(main)");
  const [stack, engineering, slides, header, toggle] = await Promise.all([
    read(path.join(root, "about/_components/web-engineer/tech-stack.tsx")),
    read(path.join(root, "about/_components/web-engineer/web-engineer.tsx")),
    read(path.join(root, "about/_components/VerticalSlides.tsx")),
    read(path.join(root, "_components/main-layout/index.tsx")),
    read(path.join(root, "_components/mode-toggle.tsx")),
  ]);
  return { stack, engineering, slides, header, toggle };
}
