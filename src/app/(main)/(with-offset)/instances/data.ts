export type Instance = {
  id: string;
  title: string;
  /** 全部をひとりで作っていない作品の、shio の担当 */
  role?: string;
  year?: number;
  url: string;
};

export const instances: Instance[] = [
  {
    id: "rakbil-tex",
    title: "ラクビル",
    role: "CTO",
    url: "https://rakbil.com/",
  },
  {
    id: "grand",
    title: "GRAND",
    role: "アートディレクター",
    url: "https://tokyo-grand.jp/",
  },
  {
    id: "lower-entropy",
    title: "「エントロピーを下げれる奴が偉い」、",
    year: 2026,
    url: "https://note.com/rakbil/n/n16a0b62cd206",
  },
  {
    id: "tiny-hype-girl",
    title: "心にちっちゃいギャルを飼え",
    year: 2026,
    url: "https://tinyhypegirl.com",
  },
  {
    id: "udume-no-hanashi",
    title: "ウヅメノハナシ - 雨乃ウヅメ",
    role: "作曲、コーラス、MIX",
    year: 2026,
    url: "https://youtu.be/3up-LuQeFKw",
  },
  {
    id: "hai-yorokonde",
    title: "【A cappella REMIX】はいよろこんで / こっちのけんと with shio",
    year: 2024,
    url: "https://youtu.be/KEUbxZqZWMQ",
  },
  {
    id: "tokyo-shandy-rendezvous",
    title:
      "【アカペラカバー】トウキョウ・シャンディ・ランデヴ feat. 花譜, ツミキ - MAISONdes covered by shio",
    year: 2023,
    url: "https://youtu.be/7qyZWwgqGf8",
  },
  {
    id: "human",
    title: "ヒトと人間",
    year: 2023,
    url: "https://youtu.be/jE6Blb8wf5U",
  },
  {
    id: "paternality",
    title: "炬燵、贖宥、猫とパンダ、ナンセンス文学、（父性）",
    year: 2023,
    url: "https://note.com/music_shio/n/ne77c48c6f2d0",
  },
  {
    id: "harmonic-entropy",
    title: "DyadにおけるHarmonic Entropy",
    year: 2022,
    url: "https://zenn.dev/music_shio/articles/79f86f0c9c8e34",
  },
  {
    id: "kangaeru-okayama",
    title: "NHK岡山『考える岡山』",
    role: "ロゴ、オープニング映像（CG、音楽）",
    year: 2022,
    url: "https://www.nhk.or.jp/okayama/info/articles/310/002/01/",
  },
  {
    id: "what-8k-sees",
    title: "8Kでなにがみえるかな",
    role: "音楽",
    year: 2021,
    url: "https://x.com/tokanoya/status/1372883750204239872",
  },
  {
    id: "neo-nenga",
    title: "ネオネンガ",
    year: 2021,
    url: "https://note.com/music_shio/n/n4d7fee947d2f",
  },
  {
    id: "utonality",
    title: "UtonalityとNegative Harmonyに見る下方倍音領域のクオリア",
    year: 2020,
    url: "https://youtu.be/aqEWus3q_mU",
  },
  {
    id: "non-existent-discipline",
    title: "無い学問",
    year: 2020,
    url: "https://note.com/music_shio/n/n6d154dd0cab0",
  },
  {
    id: "or-sushi",
    title: "都会のオア鮨",
    year: 2019,
    url: "https://note.com/music_shio/n/n24d621d10eb5",
  },
];

export const roleOf = (id: string) => instances.find((instance) => instance.id === id)?.role;
