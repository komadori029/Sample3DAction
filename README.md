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
## Phase 5
タイトル：方向キー/左スティックで選択、×決定。オプション：上下で選択、左右で音量変更、○戻る。音量はlocalStorage保存。
戦闘：左スティック移動、右スティックカメラ、×ジャンプ、○回避、□弱攻撃、△強攻撃、OPTIONSタイトル。敵を倒すとWIN、自分のHPが0ならLOSE。リザルト：×でタイトル。
音声有効化のみ画面のボタンをクリックまたはキーボードで操作。タイトル・戦闘BGM、勝敗ジングル、ネオン都市、ブルーム、回避残像、敵攻撃予兆、ヒットストップとカメラシェイクを実装。
## 公開
GitHub PagesのSourceをGitHub Actionsに設定。mainへのpushで自動公開。
