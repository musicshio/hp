# hp

[musicshio.com](https://musicshio.com)。music_shio（shio）の個人サイト。

## 設計思想

- 目的は思想を伝えること。作品はそのための手段。
- 文字組みそのもので画面を構成する。枠やカードは使わない。
- なぜ必要か説明できない要素は入れない。
- 同じ値を複数の場所に書かない。

| 内容                 | ファイル          |
| -------------------- | ----------------- |
| 思想                 | `CONSTITUTION.md` |
| 見た目と動きのルール | `DESIGN.md`       |
| 色と動きの値         | `tokens.json`     |

This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## デザイントークン

色と動きは `tokens.json` だけに書く。形式は W3C Design Tokens Community Group の [Design Tokens Format Module](https://www.designtokens.org/tr/2025.10/format/) に沿っている。

書体と余白のトークンは `DESIGN.md` の YAML に書く。

どちらかを変更したら、次のコマンドで `src/app/tokens.css` と `DESIGN.md` を更新する。`DESIGN.md` の本文では、トークン名の後ろの（）に値が入る。

```bash
bun run tokens
```

更新し忘れると CI が落ちる。

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
