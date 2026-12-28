import type { ReactNode } from "react";
import { Link } from "@mui/material";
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
      sx={{ ...tapArea(tapInset), font: "inherit", textUnderlineOffset: "0.25em" }}
    >
      {children}
    </Link>
  );
}
