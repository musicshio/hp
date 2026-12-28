import { Box } from "@mui/material";
import { antique } from "@/lib/fonts";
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
  return (
    <Box position="relative" height="100dvh">
      <AboutTitle />
      <Box
        component="p"
        sx={{
          position: "absolute",
          top: { xs: "20vh", sm: "14vh" },
          right: { xs: "20vw", sm: "24vw" },
          writingMode: "vertical-rl",
          fontFamily: antique.style.fontFamily,
          fontSize: { xs: "2.4vh", sm: "2.75vh" },
          lineHeight: 1,
          letterSpacing: "0.06em",
          whiteSpace: "nowrap",
        }}
      >
        アカデミアと社会の隙間に落っこちた曖昧なアーティストです。
      </Box>
      <Box
        component="ul"
        sx={{
          position: "absolute",
          left: { xs: 16, sm: 24 },
          bottom: { xs: 24, sm: 32 },
          display: "flex",
          flexWrap: "wrap",
          columnGap: "0.8em",
          width: { xs: "56vw", sm: 360 },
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
