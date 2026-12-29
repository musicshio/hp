import Slide from "@/app/(main)/about/_components/slide";
import VerticalTitles from "@/app/(main)/_components/vertical-titles";

const links = [{ name: "note", href: "https://note.com/music_shio" }];

const thoughts = [
  { title: "トートロジーと、雑談と。", year: 2026, id: "nfc8d72c2f645" },
  { title: "風になる", year: 2026, id: "nc2f23bb54616" },
  {
    title: "全てが許される不自由で、どう踊るか ——Vibe-逍遥遊、あるいは準静的ふよふよ",
    year: 2025,
    id: "nb10707ce2f7f",
  },
  {
    title: "自身の存在を世界に溶かしてみるテスト ——これまでの10年と、これからの10年（仮）",
    year: 2024,
    id: "nf54ca75c100f",
  },
  { title: "炬燵、贖宥、猫とパンダ、ナンセンス文学、（父性）", year: 2023, id: "ne77c48c6f2d0" },
  { title: "「没頭」という名の、愛のインターフェース", year: 2021, id: "n4d6f92b962b4" },
  { title: "Post Post Truth", year: 2019, id: "n591ad5408085" },
];

export default function Thoughts() {
  return (
    <Slide title="Thoughts" links={links} scrollable>
      <VerticalTitles
        items={thoughts.map(({ title, year, id }) => ({
          title,
          year,
          href: `https://note.com/music_shio/n/${id}`,
        }))}
      />
    </Slide>
  );
}
