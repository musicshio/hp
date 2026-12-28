import { Link, Stack } from "@mui/material";
import { tapArea } from "@/lib/tap-area";

export type TitleLink = { name: string; href: string };

export default function TitleLinks({ links }: { links: TitleLink[] }) {
  return (
    <Stack direction="row" spacing={3} sx={{ mt: { xs: links.length ? 1.5 : 0, sm: 0 } }}>
      {links.map(({ name, href }) => (
        <Link
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          color="inherit"
          sx={{
            ...tapArea("-12px"),
            fontFamily: "var(--font-latin)",
            fontWeight: 500,
            textUnderlineOffset: "0.25em",
            pointerEvents: "auto",
          }}
        >
          {name}
        </Link>
      ))}
    </Stack>
  );
}
