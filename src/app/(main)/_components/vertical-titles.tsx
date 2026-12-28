import { Box, Link } from "@mui/material";
import { antique } from "@/lib/fonts";
import { tapArea } from "@/lib/tap-area";

export type VerticalTitlesProps = {
  items: { title: string; year?: number; href: string }[];
};

/** 縦書きの題の右に引く線。初めは幅 0 で、backgroundSize を変えて見せる。 */
export const sideLine = {
  pr: "0.15em",
  boxDecorationBreak: "clone",
  WebkitBoxDecorationBreak: "clone",
  background: "linear-gradient(currentColor, currentColor) no-repeat right / 0 100%",
};

export default function VerticalTitles({ items }: VerticalTitlesProps) {
  return (
    <Box
      component="ul"
      sx={{
        m: 0,
        p: 0,
        listStyle: "none",
        display: "flex",
        writingMode: "vertical-rl",
        flexDirection: "column",
        flexWrap: "wrap",
        alignItems: "flex-start",
        alignContent: "flex-start",
        width: "100%",
        rowGap: { xs: "4vw", sm: "2.2vw" },
        columnGap: 3,
      }}
    >
      {items.map(({ title, year, href }) => (
        <li key={href}>
          <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            color="inherit"
            underline="none"
            sx={{
              display: "block",
              ...tapArea(items.length > 1 ? "-12px -2vw" : "-16px"),
              fontFamily: `var(--font-latin), ${antique.style.fontFamily}`,
              fontSize: { xs: "1.8vh", sm: "2.6vh" },
              lineHeight: 1.6,
              maxHeight: { xs: "50dvh", sm: "calc(100dvh - 250px)" },
              "& > .title": sideLine,
              "&:hover > .title, &:focus-visible > .title": { backgroundSize: "2px 100%" },
              "@media (hover: none)": { "& > .title": { backgroundSize: "1px 100%" } },
            }}
          >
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
            {year && (
              <Box
                component="span"
                sx={{
                  display: "inline-block",
                  fontSize: "0.5em",
                  mt: "1em",
                  whiteSpace: "nowrap",
                }}
              >
                {year}
              </Box>
            )}
          </Link>
        </li>
      ))}
    </Box>
  );
}
