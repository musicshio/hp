import { Box } from "@mui/material";
import VerticalTitle from "./vertical-title";

export type VerticalTitlesProps = {
  items: { title: string; role?: string; year?: number; href: string }[];
  tabIndex?: number;
};

export default function VerticalTitles({ items, tabIndex }: VerticalTitlesProps) {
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
      {items.map(({ title, role, year, href }) => (
        <li key={href}>
          <VerticalTitle
            title={title}
            note={[role, year].filter(Boolean).join(" ")}
            href={href}
            tabIndex={tabIndex}
            tapInset={items.length > 1 ? "-12px -2vw" : "-16px"}
          />
        </li>
      ))}
    </Box>
  );
}
