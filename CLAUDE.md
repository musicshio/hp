# hp

music_shio（shio）の個人サイト。思想を伝えるためにあり、作品はその手段。

デザインや構成に触る前に `CONSTITUTION.md` と `src/lib/design-rules.ts` を読む。

## 開発

- bun を使う。Node は 18.18 以上。
- 色は `src/lib/design-tokens.ts` と `src/app/globals.css` の両方にある。変えるときは揃える。
- ブラウザペインが裏にあるとアニメーションと View Transition が止まり、画面が古いまま写る。
