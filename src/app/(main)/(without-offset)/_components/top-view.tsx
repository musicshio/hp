import { Box } from "@mui/material";
import VerticalCopy from "@/app/(main)/_components/vertical-copy";
import EnterText from "./enter-text";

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
      <VerticalCopy
        top="auto"
        bottom={{ xs: 16, sm: 24 }}
        left="9vw"
        maxHeight={{ xs: "calc(100dvh - 80px)", sm: "calc(100dvh - 96px)" }}
        fontSize={{ xs: "max(2vh, 0.8rem)", sm: "max(2.2vh, 1rem)" }}
      >
        <EnterText text="文脈の波にかき消されそうな実在の温かさにスポットライトを。" />
      </VerticalCopy>
    </Box>
  );
}
