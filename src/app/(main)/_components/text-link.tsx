import type { ReactNode } from "react";
import { Link } from "@mui/material";
import { sinks } from "@/lib/feedback";
import { tapArea } from "@/lib/tap-area";

export type TextLinkProps = {
  href: string;
  tapInset: string;
  children: ReactNode;
};

/** 下線のついた横書きの外部リンク。書体は置かれた場所のものを引き継ぐ。 */
export default function TextLink({ href, tapInset, children }: TextLinkProps) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      color="inherit"
      underline="none"
      sx={{
        ...tapArea(tapInset),
        ...sinks(0.96),
        font: "inherit",
        "& > span": {
          display: "inline-block",
          textDecoration: "underline 1px",
          textUnderlineOffset: "0.25em",
        },
        "@media (hover: hover)": { "&:hover > span": { textDecorationThickness: "2px" } },
        "&:focus-visible > span, &:active > span": { textDecorationThickness: "2px" },
      }}
    >
      <span>{children}</span>
    </Link>
  );
}
