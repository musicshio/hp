import {
  SiAmazonaws,
  SiApollographql,
  SiDart,
  SiDocker,
  SiFirebase,
  SiFlutter,
  SiGithub,
  SiGithubactions,
  SiGooglecloud,
  SiGraphql,
  SiJest,
  SiKotlin,
  SiKubernetes,
  SiLinux,
  SiMysql,
  SiNestjs,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPrisma,
  SiPython,
  SiReact,
  SiRust,
  SiTerraform,
  SiTypescript,
  SiUbuntu,
  SiVercel,
} from "react-icons/si";
import { Box } from "@mui/material";
import LogoButton, { Logo, logoCell } from "@/app/(main)/about/_components/logo-button";
import ClaudeIcon from "./claude-icon";

const columns: Logo[][] = [
  [
    ["TypeScript", SiTypescript],
    ["GraphQL", SiGraphql],
    ["Kotlin", SiKotlin],
    ["Dart", SiDart],
    ["Rust", SiRust],
    ["Python", SiPython],
  ],
  [
    ["NestJS", SiNestjs],
    ["Node.js", SiNodedotjs],
    ["Prisma", SiPrisma],
    ["Apollo", SiApollographql],
    ["Next.js", SiNextdotjs],
    ["Vercel", SiVercel],
    ["React", SiReact],
    ["Flutter", SiFlutter],
    ["Jest", SiJest],
  ],
  [
    ["AWS", SiAmazonaws],
    ["Google Cloud", SiGooglecloud],
    ["Firebase", SiFirebase],
    ["MySQL", SiMysql],
    ["PostgreSQL", SiPostgresql],
    ["Docker", SiDocker],
    ["Kubernetes", SiKubernetes],
    ["Terraform", SiTerraform],
    ["Linux", SiLinux],
    ["Ubuntu", SiUbuntu],
  ],
  [
    ["Claude", ClaudeIcon],
    ["GitHub", SiGithub],
    ["GitHub Actions", SiGithubactions],
  ],
];

export type TechStackProps = {
  pointed: string | null;
  onPoint: (name: string | null) => void;
};

export default function TechStack({ pointed, onPoint }: TechStackProps) {
  return (
    <Box
      onPointerLeave={(e) => e.pointerType === "mouse" && onPoint(null)}
      sx={{
        "--cell": logoCell,
        display: "flex",
        flexDirection: "row-reverse",
        alignItems: "flex-start",
        width: "fit-content",
        flexShrink: 0,
        mr: { xs: 0, sm: "12vw" },
      }}
    >
      {columns.map((column) => (
        <Box key={column[0][0]} display="flex" flexDirection="column">
          {column.map((logo) => (
            <LogoButton key={logo[0]} logo={logo} pointed={logo[0] === pointed} onPoint={onPoint} />
          ))}
        </Box>
      ))}
    </Box>
  );
}
