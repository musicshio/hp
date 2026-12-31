---
version: alpha
name: music_shio
description: music_shio の個人サイト。白黒、文字中心。
colors:
  light:
    primary: "#000000"
    background: "#ffffff"
    muted: "rgba(0, 0, 0, 0.48)"
    border: "rgba(0, 0, 0, 0.14)"
  dark:
    primary: "#ffffff"
    background: "#000000"
    muted: "rgba(255, 255, 255, 0.5)"
    border: "rgba(255, 255, 255, 0.12)"
typography:
  title:
    fontFamily: Jost
    fontSize: 3.75rem
    fontWeight: 500
    lineHeight: 1.2
  label:
    fontFamily: Jost
    fontSize: 12px
    fontWeight: 500
  label-mobile:
    fontFamily: Jost
    fontSize: 16px
    fontWeight: 500
  vertical-copy:
    fontFamily: Shippori Antique
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0.06em
  vertical-title:
    fontFamily: Jost, Shippori Antique
    lineHeight: 1.6
  body:
    fontFamily: Zen Kaku Gothic New
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: 0px
  full: 9999px
spacing:
  margin-mobile: 16px
  margin-desktop: 24px
  label-padding: 10px
  tap-target: 44px
motion:
  enter:
    duration: 3000ms
    timingFunction: ease-out
  text-enter:
    duration: 1400ms
    timingFunction: ease-in-out
  text-enter-step:
    duration: 60ms
  color-mode:
    duration: 1200ms
    timingFunction: ease
  mode-change:
    duration: 900ms
    timingFunction: cubic-bezier(0.4, 0.1, 0.4, 1)
  page-out:
    duration: 200ms
    timingFunction: ease
  page-in:
    duration: 350ms
    delay: 150ms
    timingFunction: ease
  title-change:
    duration: 400ms
    timingFunction: cubic-bezier(0.6, 0, 0.1, 1)
  title-change-step:
    duration: 40ms
  copy-change:
    duration: 700ms
    timingFunction: cubic-bezier(0.6, 0, 0.1, 1)
  section-change:
    duration: 700ms
  state-change:
    duration: 300ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  background-fill:
    duration: 300ms
    timingFunction: ease
  slide-change:
    duration: 500ms
  view-turn:
    duration: 240000ms
  icon-change:
    duration: 400ms
    timingFunction: ease
  label-enter:
    duration: 150ms
    timingFunction: ease
  label-move:
    duration: 250ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  slide-drag:
    duration: 150ms
  pointer-follow:
    duration: 500ms
  touch-hold:
    duration: 400ms
  touch-release:
    duration: 150ms
  tilt-reset:
    duration: 4000ms
  loading:
    duration: 500ms
    timingFunction: ease-in-out
components:
  vertical-copy:
    textColor: "{colors.light.primary}"
    typography: "{typography.vertical-copy}"
  vertical-title:
    textColor: "{colors.light.primary}"
    typography: "{typography.vertical-title}"
  text-link:
    textColor: "{colors.light.primary}"
  header-link:
    textColor: "{colors.light.primary}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "{spacing.label-padding}"
  slide-indicator:
    backgroundColor: "{colors.light.muted}"
    size: 8px
    rounded: "{rounded.full}"
  mode-toggle:
    textColor: "{colors.light.primary}"
    size: 30px
  cube-section:
    backgroundColor: "{colors.light.primary}"
---

# music_shio

## Overview

music_shio の個人サイト。配色はモノクロで、縦書きの文章を大きな余白の中に置く。背景では薄い霧が動く。枠やカードは使わない。

なぜ必要か説明できない要素は入れない。

## Colors

ライトモードは白背景に黒文字、ダークモードは黒背景に白文字。アクセントカラーはない。

- **Primary**：文字とアイコン。`light.primary`（#000000）、`dark.primary`（#ffffff）。
- **Background**：背景。`light.background`（#ffffff）、`dark.background`（#000000）。
- **Muted**：目立たせたくない要素。Primary の透明度を下げた色。`light.muted`（rgba(0, 0, 0, 0.48)）、`dark.muted`（rgba(255, 255, 255, 0.5)）。

## Typography

- Jost（500）：欧文の見出し、ナビゲーション、リンク。見出しは `title`（Jost 500 3.75rem）、ナビゲーションは `label`（Jost 500 12px）。和文に混じる英数字にも使う。
- しっぽりアンチック（400）：縦書きの和文。
- Zen Kaku Gothic New：上の2つを指定していない箇所のデフォルト。

日本語の文章と作品名は縦書き、欧文の見出しとナビゲーションは横書き。

縦書きの文字サイズは画面の高さに比例する。小さくなりすぎないように下限がある。

見出しは、1文字目の左側の余白（サイドベアリング）を詰めて、本文と左端を揃える。

## Layout

ヘッダー、見出し、本文の左端を揃える。左の余白は、スマホでは `margin-mobile`（16px）、それ以上の幅では `margin-desktop`（24px）。区切りには余白を使い、区切り線は引かない。

トップページのコピーは上下中央に置かず、下に寄せる。下の余白は、スマホでは `margin-mobile`（16px）、それ以上の幅では `margin-desktop`（24px）。

## Elevation & Depth

フラット。文字と操作できる要素には、ドロップシャドウもぼかしも使わない。ヘッダーの背景は透明で、立体などと重なった部分は白黒が反転する。`fog` と `cube-section` は最背面に置く。

## Shapes

背景色を付ける要素は、角丸のない長方形にする。円は `slide-indicator` のドットと `mode-toggle` のアイコンだけに使う。

| 形     | 使う要素                                                   | 角丸             |
| ------ | ---------------------------------------------------------- | ---------------- |
| 長方形 | `header-link` のホバー時の背景、`slide-indicator` のラベル | `none`（0px）    |
| 円     | `slide-indicator` のドット                                 | `full`（9999px） |

線は、操作できる要素とフォーカスの表示にだけ使う。装飾の線や、要素を囲む枠線は使わない。

| 線           | 使う要素                     | 太さと位置                                                                                    |
| ------------ | ---------------------------- | --------------------------------------------------------------------------------------------- |
| 下線         | `text-link`                  | 1px。文字から 0.25em 離す                                                                     |
| 傍線         | `vertical-title`             | 2px。文字の右に 0.15em の余白を取り、その右端に引く。ホバー中、フォーカス中、再生中に表示する |
| アウトライン | フォーカス中のリンクとボタン | 2px。要素から 4px 離す。色は文字と同じ                                                        |

アイコンは Material Icons の塗りつぶしを使い、色は文字と同じにする。`mode-toggle` は形を動かすため、Material Icons と同じ形を円2つで描く。

## Motion & Micro-interaction

操作できる要素は、ホバー、フォーカス、プレス、ローディングのすべてでフィードバックを返す。アイコンとドットは拡大し、文字は拡大せずに線か背景色を変える。

### Transition

| タイミング               | 動き                                                                                                                                                                          | トークン                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 初回表示                 | フェードイン。ページ移動では使わない                                                                                                                                          | `enter`（3000ms ease-out）                                    |
| トップページの初回表示   | コピーが読む順に1文字ずつ、0.6em 上から下へスライドしながらフェードインし、0.09em 行き過ぎてから戻る。1文字ごとに `text-enter-step`（60ms）ずつ遅れる。背景は他のページと同じ | `text-enter`（1400ms ease-in-out）                            |
| ページ移動               | クロスフェード                                                                                                                                                                | `page-out`（200ms ease）、`page-in`（350ms ease delay 150ms） |
| ページ移動時の見出し     | 1文字ずつ縦にスライドして入れ替わる。1文字ごとに `title-change-step`（40ms）ずつ長くなる                                                                                      | `title-change`（400ms cubic-bezier(0.6, 0, 0.1, 1)）          |
| ページ移動時の縦書きの文 | トップページと About の文が、読む向きに沿って上から順に消え、次の文が上から順に現れる                                                                                         | `copy-change`（700ms cubic-bezier(0.6, 0, 0.1, 1)）           |
| ページ移動時の断面       | トップページを離れると、切る位置が立方体の外まで動き、断面が小さくなって消える。戻ると逆に大きくなって現れる                                                                  | `section-change`（700ms）                                     |
| ライト／ダークの切り替え | 縦書きを読む向きに、右の列から順に、上から下へ白黒が反転する。途中でもう一度押すと、そこから逆に戻る                                                                          | `mode-change`（900ms cubic-bezier(0.4, 0.1, 0.4, 1)）         |
| 6時と18時の自動切り替え  | 背景色と文字色だけがゆっくり変わる                                                                                                                                            | `color-mode`（1200ms ease）                                   |
| ライト／ダークのアイコン | 丸に影が重なって月の形になる。戻すと影が外れて丸になる                                                                                                                        | `icon-change`（400ms ease）                                   |
| スライドの移動           | 縦にスクロールする。イージングは GSAP の `power3.out`。タッチ端末では、ドットの列をドラッグしているとき以外は標準のスクロールを使う                                           | `slide-change`（500ms）                                       |
| Instances の視点         | 何もしなくても、ゆっくり回り続ける。操作している間は止まり、離すと少しずつ元の速さに戻る                                                                                      | `view-turn`（240000ms）                                       |

ページ移動の途中でヘッダーの別のリンクを押すと、今の動きを打ち切ってすぐ次へ移る。

### Interaction

フォーカスはホバーと同じ変化に、アウトラインを加える。プレスは、どの要素も遅延なしで0.97倍に縮小し、離すと `state-change`（300ms cubic-bezier(0.16, 1, 0.3, 1)）で戻る。

| コンポーネント    | ホバー                                                                                                                                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `vertical-title`  | 2px の傍線が付く。タッチ端末では 1px の傍線を常に表示し、プレスで 2px にする                                                                                                                                                               |
| `text-link`       | 下線が 1px から 2px になる                                                                                                                                                                                                                 |
| `header-link`     | 背景が左から塗られ、文字色が反転する。`background-fill`（300ms ease）。プレスでは全体を一度に塗り、離すと左へ引く。ページを移動するときは、次のページに切り替わってから引く。タッチ端末では、離して `touch-release`（150ms）後に引き始める |
| `slide-indicator` | ドットが1.25倍になり、名前のラベルがフェードインする。`label-enter`（150ms ease）。別のドットに移ると、ラベルが移動する。`label-move`（250ms cubic-bezier(0.16, 1, 0.3, 1)）                                                               |
| `mode-toggle`     | アイコンが1.15倍になる                                                                                                                                                                                                                     |

`slide-indicator` の大きいドットは1つだけで、スクロールの量に合わせて小さいドットの上を移動する。ドットの列をドラッグすると、スライドを続けて切り替えられる。ドラッグ中は大きいドットが1.25倍になり、名前のラベルを表示する。ドットもスライドも指やカーソルに遅れて付いていき、一気に動かしても、1つ進むのに `slide-drag`（150ms）より短くはならない。列の横や両端の外へは、引くほど重くなり、12px より先へは動かない。離すと、一番近いドットの位置に収まる。

`cube-section` は、カーソルの位置に合わせて立方体の向きが変わり、断面の形が変わる。`pointer-follow`（500ms）遅れて付いていき、カーソルが画面を出ると元の向きに戻る。タッチ端末では、タップした側へ少し傾き、ドラッグするとさらに変わる。端末の傾きにも反応し、傾けたままにすると `tilt-reset`（4000ms）ほどで元の向きに戻る。許可を求めるダイアログは出さないので、許可が必要な iPhone では傾きに反応しない。

短いタップでも反応が見えるように、指を離したあと、触れてから `touch-hold`（400ms）経つまでは戻らない。動きを減らす設定では反応しない。

ローディング中はアイコンを点滅させる。`loading`（500ms ease-in-out）。

## Voice & Content Strategy

- 独自の言葉を作らない。業界で一般的な用語があれば、そのまま使う。
- 一般的な用語を、別の日本語に言い換えない。例：「ホバー」を「指す」、「アイコン」を「印」と書かない。

## Components

- `vertical-copy`：縦書きの文章。
- `vertical-title`：縦書きの作品名。リンクか、再生ボタンになる。
- `text-link`：下線付きの横書きリンク。
- `header-link`：ヘッダーのナビゲーション。現在のページのリンクは、ホバーでは変わらず、押すと他のリンクと同じように反応するが、移動はしない。
- `slide-indicator`：現在位置を示すドット。現在のものは 12px で不透明。
- `mode-toggle`：ライトモードは丸、ダークモードは月のアイコン。
- `fog`：全ページの背景に広がる霧。色は文字と同じで、不透明度は最大でライトモード7%、ダークモード9%。ゆっくり流れ、形が変わり続ける。タッチ端末では画面の上下の端でフェードアウトする。
- `cube-section`：トップページの背景に置く、立方体の断面。色は文字と同じ。立方体の向きと切る位置がゆっくり変わり、断面の形も変わり続ける。一部は霧に隠れ、輪郭がぼける。

## Do's and Don'ts

- Don't: `CONSTITUTION.md` の文章や比喩を、デザインの理由に使う。
