# hp

music_shio（shio）の個人サイト。思想を伝えるためにあり、作品はその手段。

デザインや構成に触る前に `CONSTITUTION.md` を読む。

## 開発

- bun を使う。Node は 20.9 以上。
- 色と動きの値は `tokens.json` だけに書き、変えたら `bun run tokens`。詳しくは README。
- ブラウザペインが裏にあるとアニメーションと View Transition が止まり、画面が古いまま写る。
