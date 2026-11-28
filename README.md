# Sample3DAction
Three.js + TypeScript + Vite によるブラウザ向け1対1剣戟アクション。

- [ゲーム仕様書](docs/GAME_DESIGN.md)
- [公開ページ](https://komadori029.github.io/Sample3DAction/)

## 開発
Node.js 22.12以上または24 LTS。
```sh
npm install
npm run dev
npm run build
npm run preview
```
初回 npm install で生成される package-lock.json はコミットしてください。
## Phase 2
タイトル：方向キー/左スティックで選択、×決定。オプション：上下で選択、左右で音量変更、○戻る。音量はlocalStorage保存。
戦闘テスト：左スティック移動、×ジャンプ、□仮WIN、△仮LOSE、○タイトル。リザルト：×でタイトル。
音声有効化のみ画面のボタンをクリックまたはキーボードで操作。BGMや戦闘は後のフェーズで実装。
## 公開
GitHub PagesのSourceをGitHub Actionsに設定。mainへのpushで自動公開。
