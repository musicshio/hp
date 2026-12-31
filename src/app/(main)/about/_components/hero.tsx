import { usePathname } from "next/navigation";
import { Box } from "@mui/material";
import { antique } from "@/lib/fonts";
import { SHORT_SCREEN } from "@/lib/short-screen";
import VerticalCopy from "@/app/(main)/_components/vertical-copy";
import AboutTitle from "./about-title";

const likes = [
  "タイ料理",
  "カクテル",
  "モンスターエナジー",
  "ドイツ",
  "CleanArchitecture",
  "bioinformatics",
  "フランス現代思想",
  "音楽理論",
  "男声合唱",
  "アカペラ",
  "beatbox",
  "ディアボロ",
  "太鼓の達人",
  "早押しクイズ",
  "謎解き",
  "不動産テック",
  "スタートアップ",
  "子育て",
];

export default function Hero() {
  const isCurrent = usePathname() === "/about";

  return (
    <Box
      sx={{
        position: "relative",
        height: "100dvh",
        [SHORT_SCREEN]: {
          display: "flex",
          flexFlow: "row-reverse wrap",
          justifyContent: "space-between",
          alignContent: "flex-start",
          alignItems: "flex-start",
          overflowY: "auto",
          "&& > *": { position: "static" },
          "&& > p": { mt: 4, mb: 3, mr: "18vw", maxHeight: "18em" },
          "&& > ul": { mt: 4, mb: 3, ml: { xs: 2, sm: 3 } },
        },
      }}
    >
      <AboutTitle />
      <VerticalCopy current={isCurrent} right={{ xs: "20vw", sm: "max(24vw, 330px)" }}>
        アカデミアと社会の隙間に落っこちた曖昧なアーティストです。
      </VerticalCopy>
      <Box
        component="ul"
        sx={{
          position: "absolute",
          left: { xs: 16, sm: 24 },
          bottom: { xs: 24, sm: 32 },
          display: "flex",
          flexWrap: "wrap",
          columnGap: "0.8em",
          width: { xs: "56vw", sm: "min(360px, 100vw - 420px)" },
          m: 0,
          p: 0,
          listStyle: "none",
          fontFamily: `var(--font-latin), ${antique.style.fontFamily}`,
          fontWeight: 500,
          fontSize: { xs: 13, sm: 15 },
          lineHeight: 1.8,
        }}
      >
        {likes.map((like) => (
          <li key={like}>#{like}</li>
        ))}
      </Box>
    </Box>
  );
}
