import { readFile } from "node:fs/promises";
import path from "node:path";
import TopView, { type Section } from "./_components/top-view";

/** CONSTITUTION.md を節ごとに分ける。文章はここに写さず、元のファイルをそのまま使う */
async function readConstitution(): Promise<Section[]> {
  const source = await readFile(path.join(process.cwd(), "CONSTITUTION.md"), "utf8");
  return source
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const [title, ...paragraphs] = section
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean);
      return { title, paragraphs };
    });
}

export default async function Page() {
  return <TopView sections={await readConstitution()} />;
}
