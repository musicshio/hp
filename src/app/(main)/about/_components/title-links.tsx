import { Stack } from "@mui/material";
import TextLink from "@/app/(main)/_components/text-link";

export type TitleLink = { name: string; href: string };

export default function TitleLinks({ links }: { links: TitleLink[] }) {
  return (
    <Stack
      direction="row"
      spacing={3}
      sx={{
        mt: { xs: links.length ? 1.5 : 0, sm: 0 },
        fontFamily: "var(--font-latin)",
        fontWeight: 500,
        "& a": { pointerEvents: "auto" },
      }}
    >
      {links.map(({ name, href }) => (
        <TextLink key={name} href={href} tapInset="-12px">
          {name}
        </TextLink>
      ))}
    </Stack>
  );
}
