import type { Metadata } from "next";
import { Box } from "@mui/material";
import Heading from "@/app/(main)/_components/heading";
import InstancesView from "@/app/(main)/(with-offset)/instances/_components/InstancesView";
import { instances } from "@/app/(main)/(with-offset)/instances/data";

export const metadata: Metadata = { title: "Instances" };

export default function Page() {
  return (
    <>
      <Box
        position="relative"
        zIndex={1}
        sx={{
          color: "#000",
          filter: "invert(1)",
          mixBlendMode: "difference",
          pointerEvents: "none",
          ".dark &": { color: "#fff", filter: "none" },
        }}
      >
        <Heading text="Instances" />
      </Box>
      <InstancesView instances={instances} />
    </>
  );
}
