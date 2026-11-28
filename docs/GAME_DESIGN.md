# Sample3DAction — ゲーム仕様書 v0.1

## 確定仕様
- PCブラウザ向け、剣を持つシンプルな人型キャラクターによる1対1の対CPU 3Dアクション。サイバーパンクのアート。
- Three.js / TypeScript / Vite / Gamepad API / Web Audio API / GitHub Pages。
- ゲーム操作はPlayStation系コントローラー。マウス・タッチ非対応（音声アンロックのみ例外）。
- タイトル → ゲーム → リザルト → タイトル。タイトルからオプションへ移動でき、音量調整と操作説明を表示。
- 戦闘：プレイヤーと黒い色違いの敵が剣を装備。自分のHPが0なら敗北、敵のHPが0なら勝利。自分のHPは画面上部、敵のHPは頭上に表示。
- リザルトはWIN / LOSEを表示。
- □弱攻撃、△強攻撃、○回避、×ジャンプ。敵は大ぶりな攻撃を行う。
- 攻撃・ヒットエフェクトと効果音、サイバーなBGM、シンプルなサイバーパンク3D背景。

## 仮設定（調整可能）
- 左スティック移動、右スティック三人称カメラ。メニューは左スティック/方向キー、×決定、○戻る。リザルトは×でタイトル。
- 音量：マスター/BGM/SEを個別調整、localStorage保存。
- プレイヤーは白/グレー＋シアン、敵は黒＋赤。共通の基本ジオメトリ人型モデル、片手剣。
- HP双方100。弱攻撃10ダメージ、発生0.15秒、全体0.45秒。強攻撃25、発生0.45秒、全体1秒。回避0.45秒、短い無敵時間。ジャンプ約0.8秒。
- 攻撃中は移動制限、1攻撃につき1ヒット。初期はコンボ、ガード、スタミナ、武器変更なし。
- 敵AI：接近→予備動作→攻撃→硬直→再接近。ダメージ30、予備動作0.8秒、硬直1.2秒。
- 攻撃軌跡はシアン、強攻撃は大きく明るく。ヒット火花、回避残像、軽いヒットストップ/カメラシェイク。
- SEは電子的な斬撃・金属ノイズ・風切り・メニュー音。BGMはオリジナルのシンセ系ループ。初期はWeb Audio APIで合成。
- 夜の都市屋上、ネオンのシアン/マゼンタ、平坦な正方形アリーナ、外周移動制限、ブルーム。初期は障害物なし。

## 設計
core/Game, GameLoop, SceneManager; scenes/TitleScene, OptionScene, BattleScene, ResultScene; input/GamepadInput; audio/AudioManager, BGM; characters/Character, CharacterModel, Player, Enemy, EnemyAI; combat/AttackData, CombatSystem; camera/ThirdPersonCamera; stage/CyberpunkStage; effects/EffectManager; ui/BattleHUD, HealthBar; config/GameConfig。必要な段階で追加し、パラメータは設定に集約。

## ロードマップ
1. 開発環境・Pages・実機入力確認（ユーザー確認済み）。
2. 基盤：コード分離、タイトル、オプション、画面遷移、メニュー操作。戦闘テストには仮のWIN/LOSE遷移を設ける。
3. 人型、移動・旋回・ジャンプ、カメラ、回避、アニメーション。
4. 攻撃、当たり判定、敵AI、HP、勝敗。
5. 背景、ネオン、VFX、SE/BGM、ヒット演出。
6. バランス、操作感、バグ修正、最適化。

最優先はタイトルから戦闘、リザルト、タイトルまで一周できること。Phase 2の仮操作はPhase 4で撤去する。
