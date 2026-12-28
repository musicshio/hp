/** 見た目を変えずに、SPでの当たり判定だけを広げる。隣り合うリンクの間隔の半分までにする。 */
export const tapArea = (inset: string) => ({
  position: "relative",
  "&::after": {
    content: { xs: '""', sm: "none" },
    position: "absolute",
    inset,
  },
});
