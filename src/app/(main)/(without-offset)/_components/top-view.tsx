import { Box } from "@mui/material";
import VerticalCopy from "@/app/(main)/_components/vertical-copy";

export default function TopView() {
  return (
    <Box
      position={"fixed"}
      top={0}
      left={0}
      width={"100dvw"}
      height={"100dvh"}
      sx={{ touchAction: "pinch-zoom" }}
    >
      <h1 className="sr-only">music_shio</h1>
      <VerticalCopy left="9vw" fontSize={{ xs: "max(2vh, 0.8rem)", sm: "max(2.2vh, 1rem)" }}>
        文脈の波にかき消されそうな実在の温かさにスポットライトを。
      </VerticalCopy>
    </Box>
  );
}
