"use client";

import { PointerEvent, ReactNode, useState } from "react";
import {
  SiAdobeaftereffects,
  SiAdobeillustrator,
  SiAdobephotoshop,
  SiAdobepremierepro,
  SiBlender,
  SiFigma,
} from "react-icons/si";
import { Box, Link, Stack } from "@mui/material";
import { antique } from "@/lib/fonts";
import { tapArea } from "@/lib/tap-area";
import Guides from "./guides";
import { usePageGrid } from "./use-page-grid";
import { useSpecimen } from "./use-specimen";
import { BaselineMark, textColumns, u } from "@/app/(main)/_components/page-grid";
import LogoButton, { Logo } from "@/app/(main)/about/_components/logo-button";
import Slide from "@/app/(main)/about/_components/slide";

const works = [
  {
    name: "『心にちっちゃいギャルを飼え』",
    role: "キャラクター、ロゴ、LP",
    year: 2026,
    href: "https://tinyhypegirl.com",
  },
  {
    name: "NHK『考える岡山』",
    role: "ロゴ、オープニング映像（CG、音楽）",
    year: 2022,
    href: "https://www.nhk.or.jp/okayama/info/articles/310/002/01/",
  },
  {
    name: "NHK『考える鳥取』",
    role: "ロゴ",
    year: 2023,
    href: "https://www.nhk.or.jp/tottori/info/articles/310/003/27/",
  },
  {
    name: "NHK『おかやまハレ舞台』",
    role: "ロゴ、オープニング映像",
    year: 2021,
  },
];

const tools: Logo[] = [
  ["Illustrator", SiAdobeillustrator],
  ["Photoshop", SiAdobephotoshop],
  ["Premiere Pro", SiAdobepremierepro],
  ["After Effects", SiAdobeaftereffects],
  ["Blender", SiBlender],
  ["Figma", SiFigma],
];

export default function Designer() {
  const [pointed, setPointed] = useState<string | null>(null);

  const grid = usePageGrid();
  const { specimen, handlerFor } = useSpecimen();
  const onLatin = handlerFor("Jost");
  const onJapanese = handlerFor("しっぽりアンチック");

  return (
    <Slide
      title={pointed ?? "Design"}
      links={[]}
      sx={grid}
      backdrop={<Guides />}
      titleGuide={<BaselineMark />}
      onTitlePoint={onLatin}
      titleAside={
        <Box
          aria-live="polite"
          sx={{
            fontFamily: `var(--font-latin), ${antique.style.fontFamily}`,
            fontSize: u(2),
            whiteSpace: "nowrap",
          }}
        >
          {!pointed && specimen}
        </Box>
      }
    >
      <Box
        sx={{
          height: "100%",
          display: "grid",
          gridTemplateColumns: { xs: "100%", sm: `calc(var(--u) * var(--start)) ${u(48)}` },
          rowGap: u(4),
          alignContent: "safe end",
          alignItems: "last baseline",
        }}
      >
        <Box
          sx={{
            order: { xs: 0, sm: 1 },
            fontFamily: `var(--font-latin), ${antique.style.fontFamily}`,
            fontSize: u(2),
            lineHeight: u(4),
          }}
        >
          <Box
            onPointerLeave={(e) => e.pointerType === "mouse" && setPointed(null)}
            sx={{
              display: "grid",
              gridTemplateColumns: textColumns,
              alignItems: "baseline",
              "--cell": u(4),
              "& button": { fontSize: u(4), lineHeight: 0 },
            }}
          >
            <Box component="span" aria-hidden sx={{ gridArea: "1 / 1" }}>
              {"\u200b"}
              <BaselineMark />
            </Box>
            {tools.map((logo, i) => (
              <Box key={logo[0]} sx={{ gridArea: `1 / ${i + 1}`, display: "flex" }}>
                <LogoButton logo={logo} onPoint={setPointed} />
              </Box>
            ))}
          </Box>
          <Stack component="ul" sx={{ m: 0, p: 0, listStyle: "none" }}>
            {works.map(({ name, role, year, href }) => (
              <li key={name}>
                <Row label={year} onLabel={onLatin} onText={onJapanese}>
                  {href ? (
                    <Link
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      color="inherit"
                      sx={{
                        ...tapArea(u(-2)),
                        fontFamily: "inherit",
                        textUnderlineOffset: "0.25em",
                      }}
                    >
                      {name}
                    </Link>
                  ) : (
                    name
                  )}
                </Row>
                <Row onText={onJapanese}>{role}</Row>
              </li>
            ))}
          </Stack>
        </Box>
        <Box
          role="img"
          data-guide-logo
          aria-label="music_shio のロゴ"
          sx={[
            {
              order: { xs: 1, sm: 0 },
              width: u(43),
              position: "relative",
              aspectRatio: "43 / 24",
              background: "url(/images/shio_logo_black.png) left bottom / contain no-repeat",
            },
            (theme) =>
              theme.applyStyles("dark", { backgroundImage: "url(/images/shio_logo_white.png)" }),
          ]}
        ></Box>
      </Box>
    </Slide>
  );
}

type RowProps = {
  label?: ReactNode;
  children: ReactNode;
  onLabel?: (e: PointerEvent<HTMLElement>) => void;
  onText?: (e: PointerEvent<HTMLElement>) => void;
};

function Row({ label, children, onLabel, onText }: RowProps) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: textColumns,
        alignItems: "baseline",
        height: u(4),
        whiteSpace: "nowrap",
      }}
    >
      <Box onPointerEnter={onLabel} onPointerLeave={onLabel}>
        {label}
      </Box>
      <Box
        onPointerEnter={onText}
        onPointerLeave={onText}
        sx={{ gridColumn: "2 / -1", justifySelf: "start" }}
      >
        <BaselineMark />
        {children}
      </Box>
    </Box>
  );
}
