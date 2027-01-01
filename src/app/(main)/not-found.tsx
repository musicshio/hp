import Heading from "@/app/(main)/_components/heading";
import VerticalCopy from "@/app/(main)/_components/vertical-copy";
import Offset from "@/app/(main)/about/_components/Offset";

export default function NotFound() {
  return (
    <>
      <Offset />
      <Heading text="404" />
      <VerticalCopy
        top={{ xs: "auto", sm: "14vh" }}
        bottom={{ xs: 16, sm: "auto" }}
        right={{ xs: "20vw", sm: "max(24vw, 330px)" }}
      >
        ページが見つかりません。
      </VerticalCopy>
    </>
  );
}
