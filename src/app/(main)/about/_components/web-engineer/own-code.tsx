import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Box } from "@mui/material";

const LINE = 17;

export type OwnSource = Record<"stack" | "engineering" | "slides" | "header" | "toggle", string>;

type Target = { file: keyof OwnSource; text: string };

const parts: [selector: string, target: Target][] = [
  ['header a[href="/"]', { file: "header", text: "<HeaderLogo" }],
  ['header a[href="/instances"]', { file: "header", text: 'href="/instances"' }],
  ['header a[href="/about"]', { file: "header", text: 'href="/about"' }],
  ["header button", { file: "toggle", text: "<IconButton" }],
  ['a[href="https://github.com/musicshio"]', { file: "engineering", text: 'name: "GitHub"' }],
  ['a[href="https://zenn.dev/music_shio"]', { file: "engineering", text: 'name: "Zenn"' }],
  ['h1[aria-label="Engineering"]', { file: "engineering", text: "<Slide title" }],
  ...["About", "Thoughts", "Engineering", "Music", "Design"].map((name): [string, Target] => [
    `button[aria-label="${name}"]`,
    { file: "slides", text: `name: "${name}"` },
  ]),
];

const findTarget = (element: Element) =>
  parts.find(([selector]) => element.closest(selector))?.[1] ?? null;

export default function OwnCode({
  source,
  pointed,
}: {
  source: OwnSource;
  pointed: string | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  const [target, setTarget] = useState<Target | null>(null);
  const [lit, setLit] = useState(false);
  const [lastPointed, setLastPointed] = useState(pointed);
  const visible = usePathname() === "/about/engineering";

  if (pointed !== lastPointed) {
    setLastPointed(pointed);
    if (pointed) setTarget({ file: "stack", text: `["${pointed}",` });
    setLit(pointed !== null);
  }

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setRoom(entry.contentRect.height));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let previous: Target | null = null;
    const onPointerOver = (e: PointerEvent) => {
      const next = findTarget(e.target as Element);
      if (next === previous) return;
      previous = next;
      if (next) setTarget(next);
      setLit(next !== null);
    };
    document.addEventListener("pointerover", onPointerOver);
    return () => document.removeEventListener("pointerover", onPointerOver);
  }, [visible]);

  const file = target?.file ?? "stack";
  const lines = source[file].trimEnd().split("\n");
  const current = target ? lines.findIndex((line) => line.includes(target.text)) : -1;
  const end = Math.max(0, lines.length * LINE - room);
  const offset = current < 0 ? 0 : Math.min(end, Math.max(0, (current + 0.5) * LINE - room / 2));

  return (
    <Box ref={ref} aria-hidden sx={{ flex: 1, minWidth: 0, height: "100%", overflow: "hidden" }}>
      <Box
        key={file}
        component="pre"
        style={{ transform: `translateY(${-offset}px)` }}
        sx={{
          m: 0,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          fontSize: { xs: 9, sm: 11 },
          lineHeight: `${LINE}px`,
          transition: "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        }}
      >
        {lines.map((line, i) => (
          <Box key={i} sx={{ height: LINE, opacity: lit && i === current ? 1 : 0.28 }}>
            {line}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
