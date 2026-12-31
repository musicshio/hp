/** 背景と重なったところで白黒が反転する。コントラストの検査が実際の文字色を読めるよう、昼は黒のまま filter で白にする */
export const inverts = {
  color: "#000",
  filter: "invert(1)",
  mixBlendMode: "difference",
  ".dark &": { color: "#fff", filter: "none" },
} as const;
