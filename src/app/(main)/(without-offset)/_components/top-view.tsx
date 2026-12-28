import { Box, Typography } from "@mui/material";
import { antique } from "@/lib/fonts";

export default function TopView() {
  return (
    <Box position={"fixed"} top={0} left={0} width={"100dvw"} height={"100dvh"}>
      <h1 className="sr-only">music_shio</h1>
      <Box position={"absolute"} left={"9vw"} top={"32vh"}>
        <Typography
          sx={{
            fontFamily: antique.style.fontFamily,
            writingMode: "vertical-rl",
            fontSize: { xs: 12, md: 13.5 },
            fontWeight: 400,
            letterSpacing: "0.3em",
            lineHeight: 2.6,
            mt: "2.6em",
          }}
        >
          文脈の波にかき消されそうな実在の温かさにスポットライトを。
        </Typography>
      </Box>
    </Box>
  );
}
