import type { ReactNode } from "react";
import { Box, ButtonBase, Link } from "@mui/material";
import { antique } from "@/lib/fonts";
import { sinks } from "@/lib/feedback";
import { tapArea } from "@/lib/tap-area";

type Responsive = { xs: string; sm: string };

export type VerticalTitleProps = {
  title: string;
  note?: ReactNode;
  tapInset: string;
  fontSize?: Responsive;
  maxHeight?: Responsive;
  tabIndex?: number;
} & ({ href: string } | { icon: ReactNode; pressed: boolean; onPress: () => void });

/** 縦書きの題ひとつ。href があれば外へのリンク、なければ押して切り替えるボタンになる。 */
export default function VerticalTitle({
  title,
  note,
  tapInset,
  fontSize = { xs: "max(1.8vh, 0.75rem)", sm: "max(2.6vh, 1.1rem)" },
  maxHeight = { xs: "50dvh", sm: "calc(100dvh - 250px)" },
  tabIndex,
  ...action
}: VerticalTitleProps) {
  const style = {
    ...tapArea(tapInset),
    ...sinks(0.98),
    writingMode: "vertical-rl",
    fontFamily: `var(--font-latin), ${antique.style.fontFamily}`,
    fontSize,
    lineHeight: 1.6,
    maxHeight: { xs: `max(${maxHeight.xs}, 14em)`, sm: `max(${maxHeight.sm}, 14em)` },
    "& .title": {
      pr: "0.15em",
      boxDecorationBreak: "clone",
      WebkitBoxDecorationBreak: "clone",
      background: "linear-gradient(currentColor, currentColor) no-repeat right top / 2px 0",
    },
    "&:hover .title, &:focus-visible .title, &[aria-pressed=true] .title": {
      backgroundSize: "2px 100%",
    },
    "@media (hover: none)": {
      "&& .title": { backgroundSize: "1px 100%" },
      "&&:active .title": { backgroundSize: "2px 100%" },
    },
  };

  const text = (
    <>
      <span className="title">
        {title.split(/(——)/).map((part, i) =>
          part === "——" ? (
            <span
              key={i}
              className={antique.className}
              style={{ position: "relative", left: "0.13em" }}
            >
              {part}
            </span>
          ) : (
            part
          ),
        )}
      </span>
      {note && (
        <Box
          component="span"
          sx={{ display: "inline-block", fontSize: "0.5em", mt: "1em", whiteSpace: "nowrap" }}
        >
          {note}
        </Box>
      )}
    </>
  );

  if ("href" in action) {
    return (
      <Link
        href={action.href}
        tabIndex={tabIndex}
        target="_blank"
        rel="noopener noreferrer"
        color="inherit"
        underline="none"
        sx={{ ...style, display: "block" }}
      >
        <Box component="span" sx={{ display: "block" }}>
          {text}
        </Box>
      </Link>
    );
  }

  return (
    <ButtonBase
      disableRipple
      tabIndex={tabIndex}
      aria-pressed={action.pressed}
      onClick={action.onPress}
      sx={{
        ...style,
        justifyContent: "flex-start",
        alignItems: "flex-start",
        textAlign: "start",
        gap: "0.5em",
      }}
    >
      {action.icon}
      <span>{text}</span>
    </ButtonBase>
  );
}
