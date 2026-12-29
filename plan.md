# 2026-12-29 会社HPの製品表示順変更

- トップと製品一覧の共通データでNoatsを先頭、従来2製品の相対順を維持する。既存文言・画像・動画・リンクは不変。
- 仕様・デザイン文書・順序テスト更新。関連テストおよび公開ページのカード順序と既存リンクを検証。

---

# 2026-12-29 会社HPの第3プロダクト Noats掲載

- ユーザー承認済み文章・現在公開中の無料先行体験版への導線を `data/corporateProducts.ts` に追加し、企業トップ・製品一覧・LP・閲覧用/XMLサイトマップ・llms.txtの同じ生成元を使う。Noatsの正式OGPをカード/LP冒頭とLP共有画像に使い、ロゴの画像代替文も設定する。
- `app/products/[id]/page.tsx` と共通カードに任意の配布状況/画像代替文/共有メタデータを追加。従来2製品の内容は不変。既存PORTLINKと同じ `ProductIntroVideo` をNoatsの本文横に配置し、承認済み縦型MP4と動画内フレームのポスターを使用する。
- `public/products/` の正式画像、動画、ポスターのみ追加。CSSは会社側共通配布状況の補助文だけ追加し、他のデザイン・サークル・DB・フォームは変更しない。
- SPECと会社デザイン文書を更新し、3製品のデータ、各自動生成経路、OGP/動画の実ファイル、PC/SPの実際の画面・動画再生・内部/外部リンク、既存製品とサークル分離の回帰を検証する。
- 既存本番d4a6298を基点とし、別worktreeで変更。未反映の他タスクを含めない。

# 2026年12月23日 PORTLINKのクリエイター向け紹介更新

- **対応仕様**: 企業トップと自社プロダクト一覧の紹介、既存の `/products/fanport` 個別LPを連動させ、作品発信のための同時投稿・予約・透かし・ポートフォリオを案内する。
- **実装**: `data/corporateProducts.ts` のPORTLINK製品データを正本とし、個別LPテンプレートで正式なCTAと連携条件を任意表示する。既存の会社デザイン、サムネイル、製品ID、対応SNSの順序、カテゴリ表示を維持する。
- **対象ファイル**: `SPEC.md`、`plan.md`、`data/corporateProducts.ts`、`app/products/[id]/page.tsx`。既存共通ボタンを使用し、他製品の設定と挙動は変えない。
- **検証**: lint、TypeScript、production build、許可された範囲でPC/SPの一覧・個別LP、正式利用先リンク、メタデータ、MEGA製作所の非変更を確認する。
- **制約**: 紹介動画の素材と構成は未承認のため追加しない。公開環境への反映は別承認後に実施する。

---

# 会社HPとサークルのデザイン分離・会社フォームの選択欄

- `AGENTS.md` と `SPEC.md` からサイト別の基準を参照し、サークル側のゲーム内canvasを対象外にする。
- 会社側の問い合わせと営業リンク管理の選択欄を、`components/corporate/CorporateSelect.tsx` と会社範囲のCSSで統一する。選択肢・送信値・営業リンクの機能やAPIは変えない。
- 変更ファイルのlint・型・差分を確認する。実ブラウザ確認には既存ルールどおり事前許可が必要。全テスト・本番ビルドはこの変更の対象外。

---

## 2026年12月17日 企業プロダクトの整理とMEGA製作所画像更新

### 対応する仕様

- 会社HPの企業プロダクトから「AIphone AI電話代行」と「社内文書検索システム（OCR + ローカルLLM）」を削除する
- 企業プロダクトは「同時SNS投稿ツール PORTLINK」と「MEGA製作所」の2件とする
- MEGA製作所のサムネイルと個別LPで、支給されたWebP画像を使用する

### 実装方針

- `data/corporateProducts.ts`を正本とし、2製品のデータを削除することで、企業トップ、一覧、個別LP、サイトマップ、営業リンク候補、`llms.txt`からも一貫して除外する
- 削除した製品IDは静的生成対象から外れ、個別URLのデータ参照時は404とする
- MEGA製作所は支給ファイルを`public/products/`に配置し、寸法もデータに反映する
- 削除した製品専用の未参照画像も削除する

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 製品数、表示対象、MEGA製作所の画像仕様を更新する
- `data/corporateProducts.ts` — 削除対象の製品データを削除し、MEGA製作所の画像参照と寸法を更新する
- `public/products/mega-factory-og.webp` — 支給されたMEGA製作所画像を配置する
- `public/products/ai-reception-thumbnail.png`, `public/products/aiphone-history-thumbnail.png`, `public/products/local-llm-search-thumbnail.png`, `public/products/mega-factory-thumbnail.png` — 削除製品用と差し替え前の不要画像を削除する

### 影響範囲

- 企業トップと`/products`の一覧、`/products/[id]`の個別LPとメタデータ
- HTMLサイトマップ、XMLサイトマップ、`llms.txt`、営業リンクの遷移先候補
- サークル側の作品データと、「かかりつけ開発室」の一般的な開発事例は変更しない

### 検証方法

- 削除対象の名称・ID・画像参照が運用コードに残っていないことを検索する
- 支給WebPの形式、寸法、ファイル容量を確認する
- `npm run lint`、`npx tsc --noEmit --incremental false`、`npm run build`を実行する
- ブラウザ確認は事前許可が必要なため、許可がない場合は未実施とする

### 懸念点・制約

- 削除対象の旧個別URLに専用のリダイレクトは追加せず、既存の個別LPのデータ参照仕様により404とする

---

# モード別ランキング表示

- 対応する仕様：`SPEC.md` のモード別ランキングとゲーム個別ページの閲覧導線。
- 実装方針：詳細ページの既存ランキングボタンから開くダイアログに通常・ハードのタブを表示し、選択中のモードで一覧を取得する。クリア後の登録対象モードは切り替えない。
- 変更予定ファイル：`components/games/SnowBreakoutRankingDialog.tsx`（タブとモード別取得）、`app/globals.css`（タブ表示）、`SPEC.md`（表示仕様）、関連テスト。
- 影響範囲：ランキング閲覧・クリア後の表示。ランキングの保存キーと提出検証は維持する。
- 検証方法：関連テスト、全体テスト、lint、型チェック、本番ビルド、差分確認。ブラウザ確認は `AGENTS.md` の事前許可が得られた場合に実施する。
- 懸念点・制約：ブラウザ確認には `AGENTS.md` に従い事前許可が必要。

---

# サンタ・クレースの挑戦：リトライ射出と開始画面の操作説明

## 対応する仕様

- ゲームオーバー後のリトライでは、生存中のブロックがあればボールを優先的にその方向へ射出する
- 開始画面に、バーの操作、中央命中の強化、返球時の方向制御を説明する

## 実装方針

- 有料リトライによる再射出を状態で識別し、射出時にだけ生存ブロックの中心を狙う
- 複数のブロックがある場合はボールに最も近いブロックを選び、通常速度は維持する
- ブロックがない道中と、通常のミス後の再射出は従来の右上方向を維持する
- 開始画面の説明は既存のCanvasオーバーレイ内に描画する

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 正式仕様と実装・検証方針を記録する
- `lib/games/snowBreakout.ts` — ブロック方向の射出速度を求める純粋関数を追加する
- `components/games/SnowBreakoutGame.tsx` — リトライ状態、再射出、開始画面描画を修正する
- `tests/games/snow-breakout.test.mjs`, `tests/games/public-games.test.mjs` — 射出方向と操作説明の回帰テストを追加する

## 影響範囲

- ゲームオーバー後のリトライ再射出
- ゲーム開始前のCanvas表示
- 通常ミス、ブロックがないフェーズ、当たり判定、速度は変更しない

## 検証方法

- `node --test tests/games/snow-breakout.test.mjs tests/games/public-games.test.mjs`
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- ブラウザでの視覚確認は利用許可が得られた場合に実施する

## 懸念点・制約

- ブロックの移動中もリトライ射出時点の最寄り位置を狙う
- ブラウザ利用には事前許可が必要なため、未許可の間は手動確認を実施しない

---

# サンタ・クレースの挑戦：クリア後の操作方法解放

## 対応する仕様

- 通常モードまたはデバッグ用のボスフェーズからの挑戦を1度クリアした後は、開始操作後に端末別の2種類から操作方法を選択できるようにする。ボスフェーズからの挑戦も選択確定後にボス導入へ進める
- スマートフォンは「スワイプ操作」と「タッチ操作」、PCは「カーソル操作」と「タッチ操作」を表示する
- カーソル操作は従来の完全追従、スワイプ操作は従来の移動量追従を維持する
- スマートフォンとPCのタッチ操作は押下位置へ瞬間移動し、押したままの移動にも遅延なく追従させる。途中経路は衝突対象にせず、移動先の通常当たり判定だけを適用する
- 未ログイン時の解放は最終クリアから30日間`localStorage`に保存し、ログイン中のクリアはユーザープロフィールへ有効期限なしで保存する
- アカウントに保存した解放は別端末へ同期し、有効な未ログイン時の解放はログイン後にアカウントへ移行する
- 初回解放時はクリア画面中央に金色で「操作方法が解放されました」を表示する

## 実装方針

- 開始画面の最初のポインタ種別でPCとタッチ端末の選択肢を切り替え、解放済みの場合だけ操作選択状態へ進める
- 位置指定操作はポインターイベントごとに移動先へ直接反映し、既存のバー禁止領域を適用する
- 未ログイン用の解放情報はバージョン、解放日時、失効日時を持ち、不正値と失効値は読み込み時に削除する
- ログイン中はFirestoreのユーザードキュメントに解放日時を保存し、プロフィール購読から復元する

## 変更予定のファイルと理由

- `components/games/SnowBreakoutGame.tsx` — 操作選択画面、入力切り替え、解放保存、完全追従と位置指定ワープを追加する
- `components/auth/FirebaseAuthProvider.tsx`, `lib/firebase/types.ts`, `firestore.rules` — 解放状態をユーザープロフィールへ保存・購読する
- `lib/games/snowBreakout.ts` — 操作方法の解放保存と既存の移動制約ロジックを提供する
- `tests/games/snow-breakout.test.mjs` — 操作方法の解放期限と既存の移動制約を検証する
- `SPEC.md`, `plan.md` — 正式仕様と検証方針を記録する

## 影響範囲

- 開始画面とクリア画面
- マウス、タッチ、スワイプによるバー操作
- バーとボール、魔法弾、プレゼント、妨害物の衝突
- クリア状態のローカル保存

## 検証方法

- `node --test tests/games/snow-breakout.test.mjs`
- `node --test tests/**/*.test.mjs`
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 画面状態とポインタ分岐、保存の失効判定をコード上で確認する

## 懸念点・制約

- ブラウザでの視覚・操作確認は利用許可が得られない間は未実施とする

---

# 検証済みゲームランキング

## 対応する仕様

- ボス撃破後のクリア画面から、検証済みスコアをランキングへ登録できるようにする
- 未ログイン時はその場でGoogleログインし、撃破済みの記録を維持する
- 名前はアカウントの登録名を初期表示する
- ランキング登録にコイン3枚を消費し、コイン画像とテキストで明示する。残高不足時は購入画面を開く
- 「登録しない」を選べるようにし、選択後は結果画面を閉じて初期状態から再開できるようにする
- 将来のハードモードなどを独立ランキングとして追加できるデータ構造にする
- ゲーム個別ページにOGP画像をサムネイル表示し、STARTボタン直下に上位100件を開く「ランキング」ボタンを表示する
- ログイン中の本人が登録済みなら、上位100件の外でも本人の順位、スコア、クリアタイムを表示する
- リトライボタンにコイン画像、消費枚数、ログイン中の残高を表示し、サーバー側でコイン1枚を消費する。未ログイン時は残高を隠してログインを案内し、残高不足時は専用購入モーダルを開き、購入後は保存したゲームオーバー状態から再開する

## 実装方針

- ランキングを `gameId + modeId + rulesVersion` で分離し、現在の通常モードを `normal` として登録する
- ゲーム開始時にサーバー発行の有効期限付きrun ticketを取得し、デバッグ開始は登録対象外にする
- 操作履歴とスコア発生履歴を提出し、サーバーがルール検証とスコア再計算を行った値だけを保存する
- Firestoreへのランキング書き込みはAdmin SDKだけに限定し、同一runの二重登録を防ぐ
- コイン残高の再確認、3枚の消費、run使用済み化、ベストスコア更新を同一トランザクションで実行する
- リトライ要求ごとに一意なIDを保存し、コイン1枚の消費をサーバー側で冪等に処理して二重課金を防ぐ
- 外部決済から戻る場合に備え、ゲームオーバー時点の状態、run ticket、操作履歴を`sessionStorage`へ一時保存する
- 撃破済みの未提出記録を `sessionStorage` に保存し、リロード後もログインと登録を再開できるようにする
- Canvas内に結果操作を描画し、日本語入力と認証はクリア後のHTMLダイアログを例外として使用する

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — ランキング、認証復帰、登録しない操作、モード分離を仕様化する
- `components/games/SnowBreakoutGame.tsx` — クリア後操作、記録保持、ランキングダイアログ連携を追加する
- `components/games/SnowBreakoutRankingDialog.tsx` — ログイン、名前入力、提出、ランキング表示を担当する
- `components/auth/AccountControls.tsx` — 残高不足時のリトライ専用コイン購入モーダルを表示する
- `lib/games/rankings.ts` — モード定義と共通の提出・表示型を定義する
- `lib/games/rankingTickets.server.ts` — run ticketの署名と検証を行う
- `app/api/games/runs/*`, `app/api/games/leaderboard/route.ts` — run発行、検証・登録、公開ランキング取得を行う
- `app/api/games/retry/route.ts` — リトライ用コイン消費をトランザクションで処理する
- `app/games/[id]/page.tsx`, `components/games/SnowBreakoutRankingDialog.tsx` — OGPサムネイル、ゲーム画面のランキング、本人記録を表示する
- `firestore.indexes.json` — スコア降順・クリアタイム昇順の上位100件取得を支える
- `firestore.rules`, `.env.example` — クライアント直接書き込みの禁止と署名秘密値の設定例を追加する
- `tests/games/*` — モード分離、スコア検証、UI復帰、Security Rulesを固定する

## 影響範囲

- `/games/snow-breakout`のランキング導線、`/games/snow-breakout/play`のクリア・ゲームオーバー画面、Firebase Authentication、Firestore、新規API
- 通常のゲーム進行、ゲームオーバー後のリトライ、デバッグ開始は従来の動作を維持する

## 検証方法

- ランキング・ゲーム関連テスト
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- ログイン前後の未提出記録、登録しない選択、モード別クエリをコードとテストで確認する
- 残高不足からのデバッグ購入、購入後のリトライ復帰をブラウザで確認する

## 懸念点・制約

- ブラウザ上の自動操作そのものを完全に排除することはできないため、任意スコアの直接書き込み、二重登録、明らかに不可能な操作履歴をサーバーで拒否する

---

# ブラウザゲームの公開対象とサムネイル整備

## 対応する仕様

- 公開するブラウザゲームは「サンタ・クレースの挑戦」だけとし、`test-game`は公開導線と直接URLの両方から取得できなくする
- `character.png`の顔周辺を使った専用画像をゲーム一覧、サークルトップ、OGPに使用する
- 画像は元のドットを変形・ぼかしせず、ドットが揃う倍率で拡大する

## 実装方針

- 公開ゲーム定義から`test-game`を除外し、一覧、静的パラメータ、直接アクセス、人間用・XMLサイトマップへ一貫して反映する
- ゲーム定義にサムネイルとOGP画像を持たせ、ゲーム一覧とサークルトップで共通利用する
- 詳細ページとプレイページのOpen Graph / Twitterメタデータに専用画像を設定する

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 公開対象と画像利用仕様を記録する
- `data/browserGames.ts`, `data/siteMap.ts` — 公開ゲーム定義とサイトマップからテストゲームを除外し、画像情報を追加する
- `app/games/page.tsx`, `app/games/[id]/page.tsx`, `app/games/[id]/play/page.tsx` — サムネイル表示とOGPメタデータを追加する
- `components/sections/CircleLatestSections.tsx` — トップのゲームサムネイルを専用画像へ置き換える
- `public/game-assets/santa-claus-challenge/` — 顔周辺を拡大したサムネイル・OGP画像を追加する
- `tests/games/public-games.test.mjs` — 公開ゲームとサイトマップの非公開条件を固定する

## 影響範囲

- ゲーム一覧、サークルトップ、ゲーム詳細、プレイ画面、人間用・XMLサイトマップ、SNSプレビュー
- サンタ・クレースのゲーム本体とCanvas描画は変更しない

## 検証方法

- 関連テスト、lint、型チェック、production build
- 生成画像の寸法、ドット保持、顔周辺のフレーミングを画像で確認する
- `test-game`の導線・静的パラメータ・サイトマップ参照が残っていないことを検索する

## 懸念点・制約

- ブラウザ確認は事前許可がないため実施しない

---

# ボス付近の攻撃弾ごとの接触ダメージ制限

## 対応する仕様

- 同じハートボールまたは反射魔法弾がボス付近で連続接触する間のダメージを0.7秒に1回までとする
- 接触を利用した連続ダメージは残し、ボス付近から離れて戻る通常の返球と別の攻撃弾は制限しない

## 実装方針

- ハートボールと各反射魔法弾が、それぞれ独立した接触クールダウンを保持する
- 各攻撃弾はボス周辺に滞在中のみ700msごとにダメージを許可し、周辺から離れた時点で自分のクールダウンを解除する
- クールダウン中もボスとの衝突分離、下方反射、ボス所有状態への切り替えは行う
- 他の攻撃弾のクールダウンは共有せず、ハートボール、反射弾A、反射弾Bは同時にそれぞれダメージを与えられる

## 変更予定のファイルと理由

- `lib/games/snowBreakout.ts` — 接触範囲とクールダウ判定を共通化する
- `components/games/SnowBreakoutGame.tsx` — ハートボールの連続接触時にダメージ頻度を制限する
- `tests/games/snow-breakout.test.mjs` — クールダウと接触範囲の境界値を検証する
- `SPEC.md` — 正式仕様を追記する

## 影響範囲

- ボス戦のハートボールと反射魔法弾の接触ダメージ
- ハートボールの連続ヒット計数、ブロック戦、道中の衝突処理

## 検証方法

- `node --test tests/games/snow-breakout.test.mjs`
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- クールダウ中の衝突で反射処理が残ることをコード確認する

## 懸念点・制約

- 接触範囲の余白はキャンバス上の論理座標で定義し、端末表示サイズに依存させない

---

# ゲーム画面外入力とボス戦下側エリアの拡張

## 対応する仕様

- Canvas左右の黒背景上でもマウスとタッチの入力を継続し、バーはCanvas内からはみ出さない
- ボス戦のブロック配置とボス返球中のバー制限を調整し、画面下側の返球領域を広げる
- 論理解像度540×800の比率を維持し、表示高が足りない端末ではCanvasの左右を黒背景にする

## 実装方針

- Canvasだけではなくプレイ画面全体をPointer Eventsの受け口にし、座標はCanvasの表示矩形を基準に論理座標へ変換する
- Canvas外の絶対座標はバー中心が取れるCanvas端へクランプし、タッチは従来どおり移動量でバーを動かす
- ボスブロックはボス・障壁との上下関係を維持しつつ上方へ詰め、ボス返球後のバー解禁距離も短くする
- 既存の表示幅と`dvh`の小さい方に合わせるCanvasサイズ計算は維持する

## 変更予定のファイルと理由

- `components/games/SnowBreakoutGame.tsx` — 全画面入力面、座標変換、ボス返球制限を変更する
- `lib/games/snowBreakout.ts` — バー目標座標のクランプとボスブロック配置を変更する
- `app/globals.css` — 黒背景を含むゲーム全体の入力面を定義する
- `tests/games/*.test.mjs` — 画面外入力のクランプ、下側領域、入力面の再発防止テストを追加する
- `SPEC.md`, `plan.md` — 入力範囲とボス戦領域の新しい仕様を記録する

## 影響範囲

- `/games/snow-breakout/play`のPCマウス操作とスマートフォンタッチ操作
- ボス戦各フェーズのブロック、障壁、バー移動上限、返球衝突判定
- 縦向きと高さの小さい表示領域のCanvasフィット

## 検証方法

- `node --test tests/games/game-viewport.test.mjs tests/games/public-games.test.mjs tests/games/snow-breakout.test.mjs`
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- ブラウザ利用許可を得た場合、縦向きと高さ不足の表示幅でCanvasの収まり、黒背景上の入力、ボス戦領域を確認する

## 懸念点・制約

- ブラウザウィンドウ自体の外へ出たポインターは取得できない
- LINEなどホストアプリがDOMより先に取得する閉じるジェスチャーは完全には抑止できない

---

# サンタ・クレースの挑戦：プレゼント速度・重いプレゼント返球・CLEAR演出の修正

## 対応する仕様

- 通常プレゼントはバー反射のたびに速度を上げず、一定の速度で飛ぶ
- 重いプレゼントは終了フェード完了時に専用処理でハートボールを必ず投げ返す
- ボス退場後のCLEAR画面はゆっくりフェードインする

## 実装方針

- 通常プレゼントのバー反射に固定速度と最低上向き成分を適用する
- 重いプレゼントは実際にプレゼントを発射する瞬間に、ボス保持位置のハートボールを直接射出する
- プレゼント攻撃開始時はつららの有無に依存せず、敵と全種類の弾を共通フェード状態へ移す
- カウントダウンの暗転・文字は開始直後にフェードインする
- ボス退場開始時刻からCLEARへの経過時間を求め、暗転と文字に段階的な透明度を適用する

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 固定速度、確実な返球、CLEARフェードを明記する
- `components/games/SnowBreakoutGame.tsx` — プレゼント物理、ボール射出、CLEAR描画を修正する
- `lib/games/snowBreakout.ts` — 固定速度の反射とフェード透明度を純粋関数化する
- `tests/games/snow-breakout.test.mjs` — 速度累積防止、返球判定、フェードの回帰テストを追加する

## 検証方法

- 関連テスト、lint、型チェック、production build
- ブラウザ確認は事前許可がないため未実施とする

---

# サンタ・クレースの挑戦：反射弾・ポーズ・スコア・道中出現調整

## 対応する仕様

- 黄色い反射弾はボス命中後にランダムな斜め下へ返し、バーが打ち返すまで攻撃対象と衝突しない
- Canvas右上のポーズボタンをHUD外枠の内側へ収め、停止中は上部HUDを含むCanvas全体へオーバーレイして中央に「POSE」を表示する。画面内の次のタップで再開する
- チュートリアル中は加点しない。道中・ボス戦ではジンジャーブレッド撃破+10、ストッキング撃破+20、反射可能物のバー返球ごとに+1、ボス撃破+1000とする
- クリア時にスコアと開始からのクリアタイム、ゲームオーバー時にスコアを表示し、ボス開始のデバッグ記録は「（デバッグ用 00:00）」とする
- 道中敵の固定数を廃止し、早い撃破で次の出現を前倒しする

## 実装方針

- ポーズはブラウザの時刻と分離したゲーム内時刻を止める。個別タイマーを加算補正せず、会話、弾、敵、エフェクト、状態異常、ボス技を同じフレームで保持する
- ボスが返した黄色弾に「バー返球待ち」を持たせ、バー反射で友好弾の攻撃判定を戻す
- ボス撃破の加点表示は画面中央へ通常よりかなり大きく描画し、表示時間も長くする
- 踊り攻撃は黄色波動800msを導入時間とし、完了時点から別タイマーで12秒のバー回転を開始する。強化判定は回転後のローカルX座標の中央範囲のみを使い、ローカルY座標による表裏制限を外す
- スコア加算はチュートリアルを共通ガードで除外し、「未撃破から撃破」「バーで返球成立」「ボスHPが0に到達」の状態変化時だけ行う
- 加点表示は座標、値、開始時刻、表示時間、強調サイズを持つ共通データとし、白文字を上へ動かしながらフェードアウトする。反射可能物はバー接触位置、敵は撃破時の矩形下端、ボスは画面中央へ通常より大きく長く表示する。同時80ms以内の同値・近接表示は左右の別レーンへ分けて重なりを防ぐ
- 道中は従来の3.4秒から1.6秒へ縮む自然出現を維持し、撃破時は次回出現を0.6秒後まで前倒しする

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 固定26体と新しい可変出現の矛盾を解消し、実装・検証方針を記録する
- `lib/games/snowBreakout.ts` — スコア、タイム表示、可変出現間隔、反射弾の衝突有効判定を共通化する
- `components/games/SnowBreakoutGame.tsx` — ゲーム状態、入力、HUD、当たり判定、道中出現を変更する
- `tests/games/snow-breakout.test.mjs` — 加点、時間整形、出現前倒し、攻撃ロックの再発防止テストを追加する

## 影響範囲

- 全フェーズのゲーム内時刻、Canvas入力、上部HUD、クリア表示
- チュートリアル、道中、ボス戦の雑魚撃破と白弾反射
- 道中60秒の進行と敵の種類交互出現は維持する

## 検証方法

- `node --experimental-strip-types --test tests/games/snow-breakout.test.mjs`
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 入力経路、ポーズ中の描画時刻、スコアの二重加算防止、固定数上限の残存がないことをコード上で確認する

## 懸念点・制約

- Canvasの視覚・実操作確認は事前許可がないため実施しない

---

# ブラウザゲームの専用プレイ画面化

## 対応する仕様

- 個別ページのSTARTボタンから同じタブの`/games/{gameId}/play`へ遷移する
- プレイ画面では拡大モーダル、戻るボタン、余白、背景レイヤー、ログイン中のアカウントタブを表示しない
- 詳細ページには通常のSTARTと開発用の「ボスから挑戦」を置き、Playページのクエリから開始状態を渡す
- Canvas内のゲーム表示、操作、状態遷移は変更しない

## 実装方針

- 現在の個別ページからCanvasと拡大ボタンを外し、説明とSTART導線を表示する
- プレイ専用ページは共通の`SiteFrame`とヘッダーを使わず、黒背景の中でCanvasの高さだけを100dvhに合わせる。横幅は元のアスペクト比から自動計算する
- Playページはクエリを初回リクエストでも確実に解決できる動的レンダリングとし、`start`クエリを`startFromBoss`へ変換する。`BrowserGameRenderer`はブラウザのURLを直接参照せず、受け取った開始モードとCanvasの選択・描画だけを担当する
- `AccountControls`はプレイ専用URLでは描画しない

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 画面遷移と表示条件を記録する
- `app/games/[id]/page.tsx` — 個別ページをSTART導線に変更する
- `app/games/[id]/play/page.tsx` — 専用プレイ画面を追加する
- `components/games/BrowserGameRenderer.tsx` — Playページから開始モードをゲームへ渡す
- `components/games/SnowBreakoutGame.tsx` — ゲーム内の開発用ボタンを削除し、外部からのボス開始指定を受け取る
- `components/auth/AccountControls.tsx` — プレイ専用画面のアカウントタブを非表示にする
- `app/globals.css` — START導線と専用プレイレイアウトを追加し、不要な拡大モーダルスタイルを削除する

## 影響範囲

- ブラウザゲーム一覧から個別ページ、START、プレイ画面への導線
- プレイ画面の100dvh表示、Canvasのアスペクト比維持、周囲の黒背景
- アカウントタブのURL別表示条件

## 検証方法

- `node --test tests/games/snow-breakout.test.mjs`
- `npx tsc --noEmit --incremental false`
- `npm run lint`
- `npm run build`
- プレイURLにアカウントタブと拡大ボタンの参照がないことをコードと生成HTMLで確認する
- PlayページにCanvas以外の表示要素がないこと、ボス開始クエリがゲームへ渡ることを確認する

## 懸念点・制約

- 内蔵ブラウザでの表示確認は事前許可がないため実施しない

---

# サンタ・クレースの挑戦：スマートフォン起動時間の改善

## 対応する仕様

- Canvas内の文字はサイトの`DotGothic16`を使用する
- ゲーム内の表示はCanvasだけで描画する
- 論理解像度540×800とCSS表示サイズ、端末ピクセル密度を分離する

## 実装方針

- Webフォントの完了を初回描画の前提にせず、フォールバックを使ってCanvasを直ちに描画する。フォント完了後は非連続Canvasだけ再描画する
- ゲーム個別ページではFirebase認証の初期化を短いタイマー後まで遅らせ、Canvasの初回描画と同じフレームで重い初期化処理を行わない
- その他のページとログイン機能自体の初期化手順は維持する
- Canvasの内部バッファに使う端末ピクセル比は2を上限とし、高DPRスマートフォンのメモリ使用量と毎フレームの描画量を抑える

## 変更予定のファイルと理由

- `components/games/FixedGameCanvas.tsx` — 初回描画のフォント待機解除とDPR上限の適用
- `components/auth/FirebaseAuthProvider.tsx` — ゲーム個別ページに限定したFirebase初期化の遅延

## 影響範囲

- すべての`FixedGameCanvas`の初回描画と内部バッファ解像度
- サイト全体のFirebase Authentication、Firestore、Storageのクライアント初期化
- ログイン、プロフィール取得、設定更新、購入導線の入出力と表示仕様は変更しない

## 検証方法

- `node --test tests/games/snow-breakout.test.mjs`
- `npx tsc --noEmit --incremental false`
- `npm run lint`
- `npm run build`
- production buildの`/games/[id]`のFirst Load JSへの影響を確認する
- フォント完了待ちが描画開始をブロックしないことをコード上で確認する

## 懸念点・制約

- フォント読み込み前のごく短時間はフォールバック字形になる
- DPR上限によりDPR 3以上の端末で内部解像度は低下するが、ドット絵の表示品質と描画負荷のバランスを優先する
- ブラウザ実機確認は事前許可がないため実施しない

---
# サンタ・クレースの挑戦：ボスつらら角度と踊り不発の修正

## 対応する仕様

- ボスの3方向つららは下側を基準に、1本ずつ十分な角度間隔を開ける
- 踊る攻撃中にミスして復帰した場合も、残りの攻撃時間はバーの回転を再開する

## 実装方針

- ボスのつららを真下中心の45度間隔で生成し、3本全体に小さなランダム角を加える
- ミス時の状態異常リセットは維持し、踊り攻撃の更新時に攻撃時刻から回転タイマーを再構築する

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 角度配置と復帰時の回転仕様を明記する
- `components/games/SnowBreakoutGame.tsx` — つらら生成と踊り回転の状態復元を修正する
- `lib/games/snowBreakout.ts` — 角度生成と回転復元判定を純粋関数化する
- `tests/games/snow-breakout.test.mjs` — 角度間隔とミス復帰の回帰テストを追加する

## 検証方法

- 関連テスト、lint、型チェック、production build
- ブラウザ確認は事前許可がないため未実施とする

---

# サンタ・クレースの挑戦：プレゼント攻撃と粉雪配置の修正

## 対応する仕様

- 通常・重いプレゼント攻撃開始時は残存敵を必ずフェード退場させる
- 固定循環中の重いプレゼントでも、攻撃終了後にハートボールを必ず投げ返す
- ボスの粉雪は局所的に密集させず、増量して画面全体へある程度等間隔に配置する

## 実装方針

- プレゼント種別の開始時に残存敵の撃破フェード時刻を一括設定し、攻撃中の新規召喚も停止する
- 重いプレゼントのボール保持は攻撃終了フェードまで継続し、終了分岐で明示的に返球する
- 粉雪をセル中央基準の小さなジッター配置にし、列数・行数を増やす

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 攻撃時の敵退場、返球、粉雪配置を明記する
- `components/games/SnowBreakoutGame.tsx` — ボス攻撃状態遷移と粉雪描画を修正する
- `lib/games/snowBreakout.ts` — プレゼント中の敵退場判定を共通化する
- `tests/games/snow-breakout.test.mjs` — 通常・重いプレゼントの回帰テストを追加する

## 検証方法

- 関連テスト、lint、型チェック、production build
- ブラウザ確認は事前許可がないため未実施とする

---

# サンタ・クレースの挑戦：終盤出現・命中・消失演出の修正

## 対応する仕様

- 雪結晶は必ず下側180度のランダム方向へ発射する
- チュートリアル1のキャラクター命中時もボス戦と同じ点滅・横揺れを行う
- 道中の最後の1秒まで敵を出現させ、敵と弾の削除時は短くフェードする
- ピンクブロックは破壊時に横揺れだけを行い、ヒビを描画しない
- ミス・リトライの再発射カウントダウン中もバーを操作可能にする

## 実装方針

- 雪結晶の速度生成を下半円に限定した純粋関数へ変更する
- 既存のボス被弾フラグをチュートリアル1でも再利用する
- 既存の出現間隔式を保ったまま総数を26体へ増やし、最後の敵を59.9秒時点に出現させる
- 弾は論理削除時に短いフェード状態へ移し、敵は既存の撃破フェードを一括削除時にも再利用する
- 共通ヒビ描画からピンクブロックを除外する
- 再発射開始時に自動移動・凍結・追従停止状態を解除し、ポインター入力をカウントダウン中も処理する

## 変更予定のファイルと理由

- `SPEC.md` — 敵総数と雪結晶方向を今回の依頼へ合わせる
- `lib/games/snowBreakout.ts` — 出現時刻と雪結晶方向のテスト可能なロジックを修正する
- `components/games/SnowBreakoutGame.tsx` — 命中・消失・ブロック描画を修正する
- `tests/games/snow-breakout.test.mjs` — 終盤出現と下方向発射の回帰テストを更新する

## 影響範囲

- チュートリアル1、道中、ボス戦の敵・弾・ブロック描画
- 道中の敵総数、出現時刻、特殊攻撃方向

## 検証方法

- `node --test tests/games/snow-breakout.test.mjs`
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- ブラウザ確認は事前許可がないため未実施とする

## 懸念点・制約

- 画面上の演出確認はブラウザ許可が得られた場合に別途実施する

---

# サンタ・クレースの挑戦：キャラクター遷移と重いプレゼント返球

## 対応する仕様

- 重いプレゼント終了時は次スキルより先にハートボールを投げ返す
- チュートリアル1・2・3の開始時にもバーを初期位置へ戻す
- ボス撃破時は間隔を空けた被弾演出2回、右傾き、台詞の順に再生する
- キャラクター退場は緩やかに始まり徐々に加速する
- 初登場時はフェードインし、通常位置を少し下げる
- 禁止領域へ当たったバーは安全な横軸方向へ滑らせる

## 実装方針

- 重いプレゼントのフェード完了時に保持中のボールを明示的に返してから次スキルへ遷移する
- 既存のバー初期位置補間を各チュートリアル開始時に再利用する
- 撃破後の経過時間で2回目の被弾、傾き、台詞開始を管理する
- 退場位置へease-in補間を使い、描画時にキャラクター下部を支点として右へ回転する
- キャラクター基準Y座標だけを下げ、ブロック配置は変更しない
- ポインター目標へ直接移動できない場合は横軸、縦軸の順に安全な移動先を試す

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 今回の演出順と遷移仕様を記録する
- `components/games/SnowBreakoutGame.tsx` — 状態遷移、返球、位置・透明度・回転描画を修正する
- `lib/games/snowBreakout.ts` — 加速補間と撃破傾きの純粋ロジックを追加する
- `tests/games/snow-breakout.test.mjs` — 補間と傾きの回帰テストを追加する

## 影響範囲

- 全チュートリアル開始時のバー位置
- ボスの重いプレゼント攻撃、撃破後会話、キャラクター入退場
- キャラクターとブロックの相対配置

## 検証方法

- `node --test tests/games/snow-breakout.test.mjs`
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`

## 懸念点・制約

- ブラウザ確認は事前許可がないため未実施とする

---

# サンタ・クレースの挑戦：チュートリアル2遷移とバー状態修正

## 対応する仕様

- チュートリアル2の敵全滅後に確実にチュートリアル3へ進める
- 反射弾のボス命中10回で警告、30回で台詞付き強制終了する
- 全ブロック破壊後は不可視の行制約を解除する
- ミス・ゲームオーバー時にバーの状態異常を完全初期化する

## 実装方針

- チュートリアル2中はフェード完了敵を全滅判定まで配列に保持する
- 反射弾とキャラクターの衝突を追加し、既存の被弾モーションを再利用する
- ブロックが0個なら最低Yを0とし、キャラクター矩形との実衝突だけを残す
- 状態異常の開始・終了時刻と回転・追従フラグをゼロへ戻し、停止時間補正の対象外にする

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 正式仕様と検証方針を更新する
- `components/games/SnowBreakoutGame.tsx` — 遷移、衝突、リセット処理を修正する
- `lib/games/snowBreakout.ts` — 命中回数とバー最低Yの純粋ロジックを修正する
- `tests/games/snow-breakout.test.mjs` — 回帰テストを追加・更新する

## 検証方法

- 関連テスト、lint、型チェック、production build
- ブラウザ確認は事前許可がないため未実施とする

---

# 共通本文エディターのファイルリンク

## 対応する仕様

- 管理画面からPDFまたはプレーンテキストを本文へ挿入できるようにする
- 公開画面ではファイルを専用ボタンにせず、通常のリンクと同じ形式で開く
- 許可外のファイルは選択UI、クライアント検証、Storage Rulesで拒否する

## 実装方針

- 保存用の本文セグメントに`file`種別を追加し、URL、Storageパス、元ファイル名、MIMEタイプ、サイズを保存する
- 公開データへの変換時に既存の`link`セグメントへ変換し、`RichBody`の通常リンク表示を再利用する
- 最大8件、1件10MB、`.pdf`と`.txt`のみを許可する
- 差し替え・ブロック削除・記事削除時は既存メディアと同様にStorageの実ファイルも削除する

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md`: 許可形式、容量、件数、表示方法を正式化するため
- `components/admin/AdminContentManager.tsx`: ファイルブロックの追加、編集、差し替えを実装するため
- `lib/firebase/types.ts`, `lib/firebase/content.ts`, `lib/firebase/content.server.ts`: 型、検証、Storage保存、公開表示用変換、削除を実装するため
- `storage.rules`: 許可MIMEタイプと容量をStorage側で強制するため

## 影響範囲

- 作品、グッズ、日記、ニュース、技術ノートの編集・詳細表示
- Firestoreの各`bodySegments`とStorageの`content/{contentType}/{itemId}/`
- 既存の文章、リンク、画像、動画セグメントの保存形式は変更しない

## 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- コード上で許可形式、件数、容量と既存データの後方互換を確認する

## 懸念点・制約

- 公開コンテンツのStorage URLは従来どおり公開され、保存専用操作は提供しない
- Firebase Rulesはデプロイ後に本番へ反映される
- ブラウザ確認は事前許可が必要なため、許可がない場合は未実施とする

---

# 作品・グッズ・ニュース・技術ノートの下書きリンク公開

## 対応する仕様

- 対象コンテンツを通常公開または下書きリンク公開で保存できるようにする
- 下書きは通常の公開導線に出さず、ランダムURLを知る人だけが閲覧できるようにする
- 通常公開に戻したときは過去の下書きURLを無効化する

## 実装方針

- Firestore文書に`publicationStatus`と`draftToken`を追加し、既存文書は通常公開とみなす
- 公開取得関数で下書きを必ず除外し、トークン検索専用のサーバー関数だけが下書き本文を返す
- `/draft/[token]`は種類に合わせた既存デザインで表示し、検索対象外とする
- トークンは`crypto.randomUUID()`をハイフンなしにした32文字の16進数で生成する
- Firestore Rulesで公開状態とトークン形式を検証し、保存操作は従来どおり管理者に限定する

## 変更予定のファイルと理由

- `lib/firebase/types.ts`, `lib/firebase/content.ts`, `lib/firebase/content.server.ts`: 公開状態の保存、読み込み、公開対象からの除外、トークン取得を実装するため
- `components/admin/AdminContentManager.tsx`: 公開方法の選択、下書き表示、共有URL導線を追加するため
- `app/draft/[token]/page.tsx`, `next.config.mjs`: 共有プレビューと検索拒否ヘッダーを追加するため
- `firestore.rules`: 新しい保存項目とトークン形式を許可するため

## 影響範囲

- 管理画面の作品、グッズ、ニュース、技術ノート管理
- 企業トップ、サークルトップ、一覧、新着、サイトマップ、AI索引の取得条件
- Firestoreの`works`、`goods`、`news`、`techNotes`

## 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 公開取得から下書きが除外され、トークン取得が下書きだけを返すことをコードとRulesで確認する

## 懸念点・制約

- ランダムURLを知る人はログインなしで閲覧できるため、URLの転送を防ぐ機密保護にはならない
- Storageの通常コンテンツは既存仕様どおり公開URLを使うため、メディアURL単体を知っている場合の取得までは防止しない

---

# サイトマップ・AI検索・コンテンツ利用制御

## 対応する仕様

- 公開ページと公開済みコンテンツを人間用と検索エンジン用のサイトマップから発見できるようにする
- AIがYukimiWorksと技術ノートの正式情報、要約、canonical URLを識別できるようにする
- AI検索による発見と引用は妨げず、モデル学習目的の自動取得は対応するクローラに対して拒否を示す
- 公開コンテンツの無断転載・一括取得・AI学習利用に関する方針と問い合わせ導線を表示する

## 実装方針

- Next.js Metadata Routeで`/sitemap.xml`と`/robots.txt`を生成し、Firestoreの公開済み記事も含める
- `/sitemap`に企業サイト、サークルサイト、公開済みの技術ノート・ニュース・作品・グッズを分類表示する
- `/llms.txt`は会社情報、主要ページ、技術ノートのタイトル・要約・正式URLに限定し、本文の一括配布は行わない
- `robots.txt`で検索用クローラは公開領域へアクセスできるようにし、GPTBot、ClaudeBot、Google-Extended、CCBotには学習目的の全体取得を許可しない
- コンテンツ利用方針ページを追加し、強制的な保護には認証・認可後のサーバー配信が必要であることを明示する

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md`: 発見性、AI利用、公開と保護の境界を正式仕様として記録するため
- `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/route.ts`: XMLサイトマップ、クローラ制御、AI用索引を提供するため
- `app/sitemap/page.tsx`, `app/content-policy/page.tsx`, `app/globals.css`: 人間用サイトマップと利用方針を企業デザインで表示するため
- `app/layout.tsx`, `components/corporate/CorporateLayout.tsx`, `components/layout/Footer.tsx`: AI用索引の発見、サイトマップと利用方針への共通導線を追加するため

## 影響範囲

- 公開ページのSEO、AI検索、フッター導線
- Firestoreから公開済みデータを読み込むサイトマップとAI用索引
- R18、管理画面、API、予約公開前、`noIndex`指定コンテンツは検索対象に含めない

## 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 生成されるルートとクローラルールをコード上で確認する

## 懸念点・制約

- `robots.txt`と利用方針は対応クローラへの意思表示であり、悪意ある取得を技術的に完全防止はできない
- 本文を強制的に保護する場合は、記事ごとの公開・有料区分と販売条件を別仕様として確定し、認証・購入確認後にサーバーから本文を返す必要がある

---

# 裏ページ・成人確認・非公開素材対応

## 追加対応: 管理画面の認証確定待ち

- Firebase Authの確定状態とFirestoreプロフィールの確定状態を個別に管理する
- 認証通信のタイムアウトやプロフィール取得前の過渡状態では管理画面からリダイレクトしない
- 認証ユーザーなし、または確定したプロフィールが管理者以外の場合だけトップへ戻す
- 主な変更対象は`components/auth/FirebaseAuthProvider.tsx`、`components/admin/AdminMessageManager.tsx`、`SPEC.md`、`plan.md`
- 検証はlint、型チェック、production buildとする

## 追加対応: 共通本文エディター

- 作品、グッズ、ニュース、技術ノートの本文編集に共通の追従ツールバーを追加する
- 本文は安全な記法で見出し、リスト、区切り、太字、斜体、配置を保存し、`RichBody`がReact要素として描画する
- リンクと画像・動画は既存の安全性検証とStorage保存を再利用する
- 主な変更対象は`components/admin/AdminContentManager.tsx`、`components/ui/RichBody.tsx`、`app/globals.css`、`SPEC.md`、`plan.md`
- 検証はlint、型チェック、production buildとし、ブラウザ操作は許可がない場合は未実施とする
- ツールバーの「目次」操作で本文中のカーソル位置へ目次記法を挿入し、`RichBody`がその位置に見出し一覧を描画する

## 追加対応: 企業サイトの技術ノート

### 対応する仕様

- 企業トップのプロダクト一覧下に「技術ノート」を追加する
- 公開済み記事が0件の場合はトップのセクションを表示しない
- 企業サイトのヘッダーとフッターには常に技術ノート導線を表示する
- `/circle/admin`から技術ノートを個別に作成、編集、削除でき、公開一覧へ移動できるようにする
- 企業トップの技術ノートカードは自社プロダクトカードと同じ幅、16:9画像領域、横スクロール配置にする

### 実装方針

## サンタ・クレースの挑戦：ボスフェーズ

### 追加対応：第3段階の攻撃順と反射・再開処理

- 障壁構築後は、ハートボールの通常投射と3方向つららを12秒間並行し、その後に踊り攻撃へ進む
- 障壁解除後は台詞を表示し、重いプレゼント→音符→粉雪→3方向つららを各12秒で固定循環させる
- 踊り攻撃の現在の回転挙動は維持し、バー反射後のY成分が下向きの場合だけ上向きへ反転する
- ミス後はハートボールを保存対象から外し、バー上から通常の右上方向へ再射出する。その他の敵・弾・攻撃はカウントダウン中停止し、位置とタイマーを維持する
- `lib/games/snowBreakout.ts`の反射方向と攻撃循環の純粋関数を再利用し、`tests/games/snow-breakout.test.mjs`で回帰検証する

### 対応する仕様

- 道中60秒完走後にキャラクターを再登場させ、会話とHP充填演出を経てHP100のボス戦を開始する
- HP100〜67、66〜34、33〜0の3段階でブロック、障壁、召喚、つらら、粉雪、音符、プレゼント、反撃を切り替える
- ボス撃破後に2つの台詞を表示し、キャラクターを上方へフェード退場させてクリア画面へ遷移する

### 実装方針

- 既存のCanvas状態機械へボス導入・3段階・撃破会話・退場状態を追加し、ボール、敵、弾、プレゼント、HPの共通処理を再利用する
- ボスHP、障壁、特殊攻撃サイクル、麻痺、回転バー、低速プレゼント、反撃クールダウンを独立した状態値として管理する
- 第3段階の反復技は粉雪、音符、重いプレゼントを各12秒で順番に循環させる
- ぼかしやCanvasシャドウは使わず、十字光、円周波動、反射、麻痺を輪郭の明確な図形で描画する

### 変更予定のファイルと理由

- `components/games/SnowBreakoutGame.tsx` — ボス戦の状態遷移、攻撃、衝突、描画を追加する
- `lib/games/snowBreakout.ts` — HP閾値、ダメージ、ブロック配置などテスト可能な純粋ロジックを追加する
- `tests/games/snow-breakout.test.mjs` — ボスダメージ、段階、配置の回帰テストを追加する
- `SPEC.md` — ボス戦の正式仕様を追記する

### 影響範囲

- 道中完了後の遷移、HUD、ボール衝突、バー操作、共通HP、ゲームオーバー・リトライ
- `character.png`、障壁、音符、プレゼント、敵、つららのCanvas描画

### 検証方法

- ボス段階、ダメージ、ブロック配置の関連テスト
- lint、型チェック、production build、差分検査
- ブラウザ確認はセキュリティ規則に従い、ユーザー許可がある場合のみ実施する

### 懸念点・制約

- 各技の「しばらく」は12秒技の順次サイクル開始として扱い、個別の待機時間は演出を阻害しない短い間隔に設定する
- 第3段階の障壁は全ブロック破壊で解除し、解除後の最初のボス命中時に台詞付き反撃、その後は10秒クールダウンで反撃する

- 既存の記事編集器とFirebase認証・管理者判定を再利用する
- Firestoreはサークルニュースと分けた`techNotes`コレクションを使用する
- 公開側は`/tech-notes`と`/tech-notes/[id]`を`CorporateLayout`で実装し、トップには最新3件だけ表示する
- サーバー側取得時に公開日時を判定し、予約中の記事は公開しない

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md`: 技術ノートの公開位置、管理境界、空状態を正式仕様として記録するため
- `data/techNotes.ts`, `lib/firebase/types.ts`, `lib/firebase/content.ts`, `lib/firebase/content.server.ts`: 専用データ型、CRUD、公開取得を追加するため
- `components/admin/AdminMessageManager.tsx`, `components/admin/AdminContentManager.tsx`: 管理項目、記事編集、公開ページ導線を追加するため
- `app/tech-notes/**`, `components/corporate/CorporateTechNoteList.tsx`: 企業側の一覧、記事カード、詳細を実装するため
- `app/page.tsx`, `components/corporate/CorporateLayout.tsx`, `app/globals.css`: トップとヘッダー・フッターの導線、企業デザインを追加するため
- `firestore.rules`: 専用コレクションの形式と管理者だけの書き込みを強制するため

### 影響範囲

- 企業トップ、企業サイトの共通ナビゲーション、技術ノート一覧・詳細
- サークル管理画面の管理項目
- Firestoreの`techNotes`とStorageの`content/techNotes/`
- サークルのニュース、作品、新着のデータ経路は変更しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- コード検索で技術ノートがサークルニュースに統合されていないことを確認する

### 懸念点・制約

- Firebase Rulesはデプロイ後に本番へ反映される
- ブラウザ確認は事前許可が必要なため、許可がない場合は未実施とする

## 追加対応: リンク集導線と作品・ニュース一覧の統合

### 対応する仕様

- リンク集の左メニューアイコンを`/icons/sweets/contents.png`へ変更し、右側メイン領域の専用リンク集ページへ遷移させる
- 作品とニュースのカテゴリー、および「すべて」を含むカテゴリー絞り込みを廃止する
- 通常作品とR18作品を同じ作品一覧内へ表示する

### 実装方針

- 既存の`/links`を他ページと共通の`SiteFrame`内にある専用ページとして維持し、サイドバーのアイコンだけを指定素材へ変更する
- 作品・ニュースの型、管理フォーム、Firestore保存値、公開カード・詳細からカテゴリーを削除する
- 既存Firestore文書にカテゴリーが残っていても読み込めるようにし、作品・ニュースを次回保存した際は旧カテゴリーを削除する
- R18の取得条件と保護画像処理は維持し、通常作品を受け取るクライアント側一覧コンポーネントでR18カードを同じグリッドへ追加する

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md`: 今回の表示・データ仕様と移行方針を記録するため
- `components/layout/Sidebar.tsx`, `app/links/page.tsx`: 指定アイコンを反映し、既存のリンク集専用ページ構造を確認するため
- `app/works/page.tsx`, `components/works/WorksGrid.tsx`, `components/works/R18WorksSection.tsx`, `components/ui/WorkCard.tsx`: 通常・R18作品を単一一覧へ統合し、カテゴリー表示を削除するため
- `app/news/page.tsx`, `app/news/[id]/page.tsx`, `components/ui/NewsCard.tsx`: 絞り込みとカテゴリー表示を削除するため
- `data/works.ts`, `data/news.ts`, `lib/firebase/types.ts`, `lib/firebase/content.ts`, `lib/firebase/content.server.ts`: 作品・ニュースのカテゴリーをデータモデルから削除するため
- `components/admin/AdminContentManager.tsx`, `firestore.rules`: 管理フォームと保存ルールからカテゴリーを削除するため
- `app/globals.css`: 使用されなくなる絞り込みタブのスタイルを削除するため

### 影響範囲

- サークルサイトの左メニュー、リンク集、作品一覧・詳細、ニュース一覧・詳細、管理画面
- Firestoreの`works`・`news`文書
- R18作品の取得権限と保護Storageは変更しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- コード検索で作品・ニュースのカテゴリーUIと`?category=`導線が残っていないことを確認する

### 懸念点・制約

- ブラウザ確認はユーザー許可が必要なため、許可がない場合は未実施として報告する
- Firebase Rulesはデプロイ後に本番へ反映される

### 追加調整: リンク集リダイレクトと過去成果物の非表示

- `/links`を`/circle`へ転送していた旧リダイレクトを削除し、実装済みのリンク集専用ページを開けるようにする
- コード管理の成果物は`data/works.ts`ですべてコメントアウトした状態を維持する
- 旧カテゴリー値が残るFirebase成果物も過去データとして公開一覧から除外し、作品由来ニュースへ反映しない
- 管理画面と公開側の成果物読み込み条件を揃え、管理画面で設定できない旧形式・不完全な文書は新着にも出さない
- カテゴリー廃止後に新規登録した作品は、従来どおりサイドバー新着、Topのニュース、ニュース一覧、更新APIへ自動反映する

## 追加対応: グッズ・作品・リンク集の管理

### 対応する仕様

- 作品とグッズを管理画面から更新し、一覧用サムネイルと文章・画像・リンクの本文ブロックを設定できるようにする
- 左メニューへ「リンク集」を追加し、リンク名、URL、任意の横長バナー、表示順を管理画面から設定できるようにする
- リンク集では通常リンクは名前を、バナーリンクはバナーと名前の両方をクリック可能にする

### 実装方針

- 作品で使用中の本文ブロック編集・保存・表示処理をグッズへ拡張し、`/goods/[id]`で詳細を表示する
- リンクはFirestoreの`links`コレクション、バナーはStorageの`content/links/{id}/`へ保存する
- バナー選択時は3:1のプレビュー内で画像をドラッグし、選択した位置をCanvasで実画像へ反映してからアップロードする
- リンク集の管理UIは内容が異なるため、既存の汎用コンテンツ管理とは分離した専用コンポーネントにする

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md`: 今回の表示・管理仕様と実装方針を記録するため
- `components/admin/AdminContentManager.tsx`, `lib/firebase/content.ts`, `lib/firebase/types.ts`: グッズを本文ブロックとサムネイルへ対応させるため
- `app/goods/page.tsx`, `app/goods/[id]/page.tsx`, `lib/firebase/content.server.ts`: グッズ一覧から詳細へ遷移し、本文を表示するため
- `components/admin/AdminLinkManager.tsx`, `components/admin/BannerCropper.tsx`, `lib/firebase/links.ts`: リンクのCRUDとドラッグ式バナートリミングを提供するため
- `app/links/page.tsx`, `components/layout/Sidebar.tsx`, `app/globals.css`: リンク集の公開表示とメニュー導線を追加するため
- `firestore.rules`, `storage.rules`: リンクデータとバナー保存を管理者に限定するため

### 影響範囲

- サークルサイトのグッズ一覧・詳細、作品管理、リンク集、左メニュー、管理画面
- Firestoreの`goods`・`links`とStorageの`content/goods/`・`content/links/`

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- Firebase Emulatorでグッズ本文とリンクの新規登録・編集・削除、バナー位置調整、公開表示を確認する

### 懸念点・制約

- Firebase Rulesはデプロイ後に本番へ反映される
- 既存グッズ文書は`description`と`image`を後方互換で読み取り、新形式で保存した後は本文ブロックとサムネイルを正本とする

## 追加対応: メッセージのX連携・R18廃止と左メニュー上揃え

### 対応する仕様

- メッセージは通常公開だけを扱い、管理画面とクイック投稿からX連携・R18設定を削除する
- 左メニューの項目を余計な上下余白なしで上揃えにする

### 実装方針

- メッセージの保存先を`messages`へ固定し、X投稿状態と公開先分岐を新規保存データから削除する
- 既存の通常メッセージに残るX関連フィールドは編集保存時に削除し、旧裏・R18コレクションは公開画面と管理画面から購読しない
- X投稿のサーバー基盤は週次お題投稿でも使用しているため、今回の対象であるメッセージ連携UI・呼び出しだけを削除する
- `.sidebar-nav`の固定最小高さと中央揃えを解除し、上揃えにする

### 変更予定のファイルと理由

- `components/admin/AdminMessageManager.tsx`, `components/messages/QuickMessageComposer.tsx`: X連携・R18の入力と投稿処理を削除するため
- `lib/firebase/messages.ts`, `lib/firebase/types.ts`, `components/messages/usePublicMessages.ts`: 通常メッセージだけを保存・購読するため
- `firestore.rules`, `storage.rules`: 新規メッセージを通常公開形式だけに制限するため
- `app/globals.css`: 左メニューを上揃えにするため

### 影響範囲

- 管理画面と公開メッセージ画面の追加・編集・一覧
- Firestoreの`messages`とStorageの`messages/`
- デスクトップとモバイルの左メニュー

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 管理画面とメッセージ画面で通常メッセージの追加・編集・削除を確認する

### 懸念点・制約

- 旧裏・R18メッセージ文書とStorage素材は自動削除せず、公開・管理対象から外す
- 週次お題のX投稿はメッセージ機能と別用途のため維持する

## 追加対応: SafariでのFirebase初期化・購読停止からの復旧

### 対応する仕様

- Firebase Authentication を利用したログインと、Firestore を正式データ元とするメッセージ表示を安定して提供する
- 管理者だけでなく通常ユーザーも、認証またはメッセージ取得の一時的な失敗から再試行できる

### 実装方針

- 認証状態・ユーザープロフィールの初期化に上限時間を設け、未完了のまま操作を無期限に無効化しない
- 失敗時は原因を隠さず画面に表示し、Firebase接続を再確認する導線を共通認証コンテキストへ置く
- Firestoreメッセージ購読の失敗を公開画面でも表示し、再購読できるようにする
- Safariで無応答になる事例があるIndexedDBを認証永続化に使わず、`localStorage`、利用できない場合は`sessionStorage`へフォールバックする
- Googleログイン成功時はAuth observerだけに依存せず、返されたユーザーを画面状態へ即時反映する
- 接続再確認では同じFirebaseインスタンスを再利用せず、ページを再読み込みしてSDK全体を初期化し直す

### 変更予定のファイルと理由

- `lib/firebase/client.ts`, `components/auth/FirebaseAuthProvider.tsx`, `components/auth/AccountControls.tsx`, `components/back-alley/BackAlleyGate.tsx`: Safari向けの認証永続化、認証・プロフィール取得のタイムアウト、再初期化、表示を共通化するため
- `components/messages/usePublicMessages.ts`, `components/messages/MessagesView.tsx`, `components/ui/MessagePanel.tsx`: Firestore購読エラーの通知と再取得導線を提供するため

### 影響範囲

- 通常ページ、裏ページ、管理画面、公開メッセージにおけるFirebase接続失敗時の表示と復旧

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- Firebase Emulator停止中に、ログイン・メッセージ画面が無期限ローディングにならず再試行可能なことを確認する

### 懸念点・制約

- Safari側の通信遮断やWebサイトデータ破損自体はサイトから強制修復できないため、失敗を検知して復旧可能にする
- 既定のIndexedDBにだけ残っている既存ログイン状態は初回反映時に引き継がれず、ユーザーは一度Googleログインをやり直す必要がある

## 追加対応: 通常Portfolioの動画アップロード

### 対応する仕様

- 管理画面から通常Portfolio作品として画像または動画を登録できる
- 動画は1本100MBまでとし、一覧・トップ・OGP用のサムネイル画像を必須とする
- 詳細ページではブラウザ標準の操作ボタン付きで動画を再生できる
- 既存の画像Portfolio、HTMLアート、ゲーム、裏Portfolioの表示は維持する

### 実装方針

- Firestoreは既存の`image`を後方互換で読み取りつつ、新規・編集保存では`media`と任意の`thumbnail`を保存する
- 画像作品は作品メディア自体をサムネイルに使い、動画作品だけ別の画像を必須とする
- `PortfolioContent`に`video`を追加し、カードではポスター画像、詳細では`<video controls playsInline>`を表示する
- Storage / Firestore Rulesは通常Portfolioのみ動画とサムネイルを許可し、裏Portfolioの画像専用仕様は変更しない

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md`: 動画とサムネイルの正式仕様を記録するため
- `components/admin/AdminContentManager.tsx`: 動画本体とサムネイルの選択・編集・削除を行うため
- `lib/firebase/types.ts`, `lib/firebase/content.ts`, `lib/firebase/content.server.ts`: 保存データと公開データを画像・動画両方に対応させるため
- `data/portfolio.ts`, `data/news.ts`, `components/portfolio/**`, `app/portfolio/[id]/page.tsx`, `app/globals.css`: カード、詳細、自動ニュース、OGPを動画作品に対応させるため
- `firestore.rules`, `storage.rules`: 管理者による動画保存を許可し、データ形式と容量・MIME制限を強制するため

### 影響範囲

- 通常Portfolioの管理画面、一覧、トッププレビュー、詳細、自動ニュース、SEOメタデータ
- Firebaseの`portfolioItems`と`content/portfolio/`配下

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 既存画像作品の後方互換読み取りと、動画作品の一覧・詳細表示を確認する

### 懸念点・制約

- Firebase Rulesはデプロイ後に本番へ反映される
- OGPは動画本体ではなく登録サムネイル画像を使う

## 追加対応: Portfolio作品のブラウザ高さへの収まり

### 対応する仕様

- 通常・裏PortfolioのHTML作品とイラストは、可能な限りブラウザの表示高さ内に収める
- 画像のアスペクト比とHTML作品の操作性は維持する

### 実装方針

- ブラウザUIの増減も反映する`dvh`を使い、モーダルと個別ページそれぞれで作品に使える縦幅をCSSカスタムプロパティとして共通化する
- 通常イラストは縦横比を保ったまま、幅と高さの両方を上限にして縮小する
- HTML作品は登録済みキャンバス比率から表示幅を決め、内容高さ可変の作品は作品内で縦スクロールできるようにする
- 裏Portfolioの通常画像と二択作品にも同じ縦幅上限を適用し、二択の操作部分の高さを確保する

### 変更予定のファイルと理由

- `SPEC.md`: Portfolio作品の縦方向の表示仕様を明記するため
- `app/globals.css`: 表裏の作品メディアのビューポート高さ制御を共通化するため

### 影響範囲

- 通常Portfolio一覧の拡大モーダルと個別ページ
- 裏Portfolio個別ページの通常画像とR18二択作品
- 一覧カードとサムネイルの寸法は変更しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- デスクトップとモバイル相当の表示高さで、縦長・横長イラスト、HTML作品、裏作品の収まりを確認する

### 懸念点・制約

- タイトルや説明など作品外のページ全体は、小さな画面では従来どおりページスクロールで閲覧する

## 追加対応: R18作品「Bunny」の二択イラスト

### 対応する仕様

- 裏PortfolioのHTMLアートとゲームはコード管理する
- R18画像は`protected/back-alley/r18/portfolio/{itemId}/`へ保存し、成人確認済みの裏ページユーザーだけが取得できる
- ユーザー依頼: `bunny`作品をR18で登録し、初期画像`1.png`の下に「あなたの番だ。どちらを引く？」と「上」「下」の選択肢を表示する。選択時は初期画像を1.6秒でフェードアウトしてから、白背景上で`a.png`または`b.png`だけを1.6秒でフェードインする。選択後は「選び直す」だけを表示する

### 実装方針

- ローカルでは`private-content/`を開発専用Route Handler経由で直接読み込み、Firebase Storageへのアップロードを不要にする。本番では同じ作品データに保存した保護Firebase Storageパスだけから取得する
- `backAlleyR18PortfolioItems/bunny`に主画像、二択インタラクション、作品情報を登録し、成人未確認者向けには既存の画像パスを含まない索引文書だけを登録する
- 詳細画面では保護Storageから3画像をBlob URLとして取得し、初期画像から選択画像へ不透明度を切り替える。サムネイルは主画像`1.png`を使用し、R18作品のHome・Portfolioカードにはピンクの`r18`バッジを重ねる
- 表裏Portfolioの詳細における日付・タグは共通コンポーネントで描画し、裏Portfolioでもリストの既定マーカーを出さない

### 変更予定のファイルと理由

- `scripts/register-bunny-r18.mjs`, `package.json`: ローカルEmulatorと本番に同じ作品データを登録するため
- `lib/firebase/types.ts`, `lib/firebase/backAlley.ts`, `firestore.rules`: 二択作品メタデータを安全に保存・取得するため
- `components/back-alley/ProtectedImage.tsx`, `components/back-alley/TwoChoiceR18Scene.tsx`, `app/back-alley/portfolio/[id]/page.tsx`, `app/globals.css`: 認可済み画像の読み込みと選択・フェード表示のため
- `README.md`, `SPEC.md`: Bunnyの登録・表示仕様を記録するため

### 影響範囲

- 裏PortfolioのR18詳細ページと、その保護Storage登録フロー
- `bunny`以外の通常・R18ポートフォリオは従来どおり単一画像を表示する

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- Local Emulator Suiteで登録スクリプトを実行し、成人未確認時の画像非取得、成人確認後のサムネイル、選択ボタン、フェード切り替えを確認する

### 懸念点・制約

- 成人確認済みの閲覧者が画像を保存または撮影する行為は防止できない
- 本番登録にはFirebase Admin SDKの本番環境変数が必要であり、今回のローカル登録とは分ける

## 追加対応: XへのGIF投稿

### 対応する仕様

- メッセージに添付したGIFをXへ`tweet_gif`としてアップロードする

### 実装方針

- 公開画像はHTTPレスポンス、保護画像はFirebase StorageメタデータからMIMEタイプを取得する
- MIMEタイプが不正確な場合に備え、ファイル先頭のGIFシグネチャも確認する
- GIFだけ`tweet_gif`、その他の画像は従来どおり`tweet_image`を使用する

### 変更予定のファイルと理由

- `lib/x/server.ts`: Xメディアカテゴリを画像形式に応じて切り替えるため
- `SPEC.md`: GIF投稿時の正式仕様を明記するため

### 影響範囲

- 通常・裏ページ・R18メッセージのX画像投稿

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`

### 懸念点・制約

- 実際のX投稿は`X_POST_DRY_RUN=false`の環境と接続済みXアカウントが必要

## 対応する仕様

- `/back-alley` 配下に黒基調の専用Top・Portfolio・Messageを追加する
- 未ログインで通常サイトの裏ページバナーを押した場合は、現在のページ上にログイン案内を表示する。直接アクセス時はログインを拒否した場合に`/`へ戻す
- 通常サイトの裏ページバナー押下時に標準モーダルで裏ページのニッチな作品への確認を行い、`backAlleyConfirmed`へ保存してから遷移する。R18作品クリック時には別途`adultConfirmed`を確認する
- 設定では裏ページ確認を表示せず、「R18作品を表示する」チェックボックスで成人確認を変更できるようにする
- 裏Portfolioは通常の裏作品とR18作品を分離し、未成人確認時はR18の黒塗り索引のみ表示する
- 裏Messageでは表用と裏用を表示し、通常Messageでは表用だけを表示する
- 既存Portfolio・Messageはすべて表用とし、初期の裏Portfolioは0件とする
- 裏ページ配下はSEOインデックス対象外とする

## 実装方針

- 成人確認は画面表示だけでなくFirestore・Storage Rulesの読み取り条件にする
- 裏Portfolioを`backAlleyPortfolioItems`、保護素材を`protected/back-alley/portfolio/{itemId}/`に分離する
- Portfolio新規追加フォームとMessageフォームから、裏ページ用・R18用の公開先を選択できるようにする
- 保護画像に永続ダウンロードURLを保存せず、Firebase Storage SDKの認可付き取得からBlob URLを作る
- Messageは`front | back-alley | r18`の保存先を分離し、未設定の既存データは`front`と解釈する
- 裏ページ用の共通フレームでTop・Portfolio・Messageのみメニュ表示する
- 管理機能は共通コンポーネントとし、裏ページからは`/back-alley/admin`で裏ページレイアウトのまま表示する
- 共通フレームのサイドバーへ、裏ページMessageパネルとCounterを追加する

## 変更予定ファイル

- `SPEC.md`, `plan.md`: 正式仕様と実装計画
- `app/back-alley/**`, `components/back-alley/**`: 専用画面、認証ゲート、フレーム、保護画像
- `components/layout/Sidebar.tsx`, `app/globals.css`: 入口バナーと黒基調デザイン
- `components/auth/**`, `lib/firebase/types.ts`: 成人確認状態の取得・更新
- `components/admin/**`, `lib/firebase/**`: PortfolioとMessageの公開先を一元管理
- `firestore.rules`, `storage.rules`: 裏データと素材の認可

## 影響範囲

- Firebaseユーザードキュメント、管理画面、Message、Security Rules、裏ページ配下のSEO

## 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 未ログイン、成人未確認、成人確認済みの表示分岐とRulesによる拒否を確認する

## 懸念点・制約

- Webで表示済みの素材を正当な閲覧者が保存する行為までは防止できない
- 将来の有料ゲームは、同じRulesにチケットまたは`purchasedWorkIds`条件を追加して拡張する

### 追加調整: R18未確認時の裏Portfolio表示

- R18表示可否は管理者ロールではなく`adultConfirmed`だけで判定し、未確認時は一覧・直接URLともR18索引カードのみを取得する。
- 裏HomeのPortfolioは通常作品・R18作品ともに注目設定された最大8件を表示し、R18作品は未確認時にも索引カードとして表示する。
- 共通ヘッダーは遷移先を指定可能にし、裏ページ内では`/back-alley`へ戻す。
- 通常ユーザー向けのR18作品データ・素材の読み取りRulesは成人確認を必須とする。管理画面の権限は維持し、公開画面では管理者も成人確認状態に従う。
- 検証: lint、型チェック、production build。Firebase Rulesの反映後、未確認の通常ユーザーで一覧・直接URL・Storage取得が拒否されることを確認する。

### 追加調整: 裏PortfolioのプレビューとR18本文

- 裏Homeの注目作品プレビューは通常Topと同じサムネイル寸法を使用する。
- R18索引にはタイトルと説明だけを保持し、未確認時も表示する。画像パス・画像データは索引に含めず、成人確認後だけ取得する。
- 裏HomeのPortfolio見出しと「その他の作品」は、表Homeと同じ導線で裏Portfolio一覧へ遷移させる。
- モバイルでは裏ページバナーを天使の羽根募金バナーの直後に表示する。
- 表裏のPortfolioカードとHomeプレビューは共通の表示コンポーネントを使用し、カード上は画像とタイトルだけを表示する。

---

## 追加対応: 裏Portfolio詳細のOGP画像

### 対応する仕様

- 非R18の裏Portfolio詳細は、登録した作品画像をOGP画像に使用する
- R18の裏Portfolio詳細は、作品画像を公開せず黒背景の中央にR18バッジを表示する
- 裏ページのnoindexを維持する

### 実装方針

- Firebase Admin SDKで公開済み文書の区分とOGP用情報だけをサーバー側で解決する
- 非R18は通常裏作品コレクションの画像だけをOGP専用Route Handlerから応答する
- R18は画像パスを持たない索引だけを参照し、共通のR18画像をサーバーで生成する
- クライアント描画の詳細ページは変更せず、同一ルートのlayoutから個別メタデータを追加する

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md`: OGPの公開区分と実装計画を記録するため
- `lib/firebase/backAlley.server.ts`: 通常裏作品とR18索引を安全に切り分けるため
- `app/back-alley/portfolio/[id]/layout.tsx`: 作品別のOGP・Xカード・noindexを生成するため
- `app/api/og/back-alley/portfolio/[id]/route.ts`: 非R18の登録画像またはR18共通画像を返すため

### 影響範囲

- `/back-alley/portfolio/[id]`のHTMLメタデータとOGP画像取得用API
- 裏Portfolio本体の認証、画面表示、Storage Rulesは維持する

### 検証方法

- 非R18で登録画像、R18で共通黒画像のURLがメタデータに設定されることを確認する
- R18用応答がR18 Storageの画像を読まないことを差分とコードパスで確認する
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`

### 懸念点・制約

- OGPはクローラから取得できる必要があるため、非R18の登録画像はOGP専用URLで公開応答する
- Firebase Admin SDKの設定がない環境では実データの応答は確認できない

---

## 追加対応: URL ID未入力時の自動採番

### 対応する仕様

- 成果物とポートフォリオのURL IDは任意入力とし、未入力で保存した場合は未使用の番号を自動で付与する。
- 自動付与する番号は「1」から順に、コード内データとFirestoreデータのどちらとも重複しない最小の正の整数文字列とする。
- URL IDを手入力した場合は、従来の形式検証と重複検証を維持する。

### 実装方針

- 使用中IDの集合から最小の未使用正整数を求める共通関数を追加する。
- 新規作成と編集の両方で、URL IDが空欄の場合に共通関数でIDを確定してから、メディア保存とFirestore保存を行う。
- ポートフォリオは表・裏・R18の購読済みIDも同じ使用中集合に含める。
- Firestore保存時のトランザクション重複検証は維持する。

### 変更予定のファイルと理由

- `lib/content/urlId.ts`: 未使用番号の選択ロジックをUIから分離するため。
- `components/admin/AdminContentManager.tsx`: URL IDを任意入力にし、空欄時に自動採番するため。
- `tests/content/url-id.test.ts`: 欠番、非数値ID、編集中IDを含む採番の再発防止のため。
- `SPEC.md`: URL IDの入力規則と自動採番仕様を同期するため。

### 影響範囲

- 管理画面の成果物・ポートフォリオの新規作成と編集保存。
- 既存の手入力URL ID、公開URL、Firestoreの保存形式は変更しない。

### 検証方法

- URL ID選択関数のテスト。
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 管理画面で空欄保存時の採番と手入力IDの検証表示を確認する。

### 懸念点・制約

- 同時保存が発生した場合はFirestoreのトランザクションで最終的な重複を防止する。

---

## 既存計画

## 追加対応: メッセージ内リンク表示

### 対応する仕様

- Message本文中のHTTP(S) URLはリンク色で表示する
- 通常のMessage画面と画像拡大表示ではリンクを操作可能にする
- 左サイドバーのMessage一覧では本文クリックで拡大表示を開き、拡大表示内のみリンクを操作可能にする

### 実装方針

- URL分割と表示を共通コンポーネントに集約する
- button内のネストされたリンクを避けるため、サイドバーの要約では`span`とし、ツールチップ内で`a`として表示する

### 変更予定のファイルと理由

- `components/messages/MessageBody.tsx`: URL検出とリンク表示を共通化するため
- `components/ui/MessagePanel.tsx`, `components/messages/MessagesView.tsx`: 各表示形態へ適用するため
- `app/globals.css`, `SPEC.md`: リンクの表示と仕様を揃えるため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`

---

## 追加対応: メッセージ保存時のX自動投稿

### 対応する仕様

- ユーザー依頼: 「Xにも投稿する」を選んだメッセージは、Firestoreへの保存成功後にXへ自動投稿する
- 管理者1名が所有するXアカウントをOAuth 2.0で接続し、テキストと最大4枚の画像を投稿する

### 実装方針

- Firebase IDトークンとFirestore上の`role: admin`をサーバー側でも検証し、X接続・投稿APIを管理者専用にする
- OAuth 2.0 Authorization Code + PKCEでXアカウントを接続し、アクセストークンと更新トークンはクライアントへ返さずFirestoreの非公開領域へ保存する
- メッセージ保存後にX投稿APIを呼び、メッセージ文書へ投稿状態・投稿ID・失敗理由を記録する
- 投稿済みIDがあるメッセージは編集保存しても再投稿せず、失敗したメッセージだけ次回保存時に再試行可能にする
- 画像はFirebase StorageのURLからサーバーで取得し、XのMedia Upload後にPostへ紐付ける

### 変更予定のファイルと理由

- `app/api/x/**`, `lib/firebase/admin.ts`, `lib/x/**`: 管理者検証、X OAuth、トークン更新、メディア・Post作成のため
- `components/admin/AdminMessageManager.tsx`, `components/messages/QuickMessageComposer.tsx`: 接続状態表示と保存後の自動投稿を行うため
- `lib/firebase/messages.ts`, `lib/firebase/types.ts`, `firestore.rules`: X投稿状態をメッセージへ保持するため
- `.env.example`, `README.md`, `SPEC.md`: X ConsoleとFirebase Adminの設定・ローカルテスト手順を明記するため
- `package.json`, `package-lock.json`: サーバー側Firebase認証にFirebase Admin SDKを使用するため

### 影響範囲

- 管理画面とMessage画面からのメッセージ新規作成・編集
- Firebase本番・エミュレーターのサーバー側認証
- X APIの投稿料金とXアカウントのタイムライン

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- X未設定・未接続・投稿済み・投稿失敗時の画面分岐を確認する

### 懸念点・制約・未確定事項

- Xへの実投稿検証は、ユーザー側でClient ID / Client SecretとCallback URLを設定し、鍵付きテストアカウントを認可した後に行う
- X投稿は保存時に即時実行し、メッセージの未来の公開日時に合わせた予約投稿は行わない

---

## 追加対応: AboutへのWhy YukimiWorks統合

### 対応する仕様

- ユーザー依頼: Why YukimiWorksの内容をAboutへ統合し、旧`/why`は`/about`へ転送する

### 実装方針

- Aboutパネルに会社紹介、3つの強み、締めのメッセージ、所在地・代表者を指定順で表示する
- サイドメニューの重複したWhy導線を削除し、`/why`へのアクセスはNext.jsのリダイレクトで`/about`へ送る

### 変更予定のファイルと理由

- `app/about/page.tsx`、`app/globals.css`: 統合後の文章とレイアウトを表示するため
- `app/why/page.tsx`、`components/layout/Sidebar.tsx`: 旧URL転送と重複導線の解消のため
- `SPEC.md`: 正式なAbout本文と転送仕様を更新するため

### 影響範囲

- Aboutの本文、サイドメニュー、旧Why URL

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- `/about`の表示および`/why`から`/about`への転送を確認する

### 懸念点・制約・未確定事項

- 既存のWhyページ固有メタデータは、リダイレクト後は使用しない

---

## 追加調整: 管理画面導線とログイン完了後UI

- Googleログインの認証状態が反映された時点でログインモーダルを閉じる
- 管理画面は5種の管理項目から始め、メッセージだけ一覧・新規追加・編集・削除まで実装する
- メッセージにはX投稿フラグと投稿結果を保存し、チェック時は保存後にXへ自動投稿する
- 検証: lint、型チェック、production build

### 追加調整: 管理画面の履歴

- 管理項目、メッセージ一覧、新規追加、編集の状態を `/admin` のクエリパラメータで管理する
- ブラウザの戻る・進む操作で、管理画面内の直前の画面へ移動できるようにする

---

## 追加対応: Firebase認証・会員表示・メッセージ管理

### 対応する仕様

- Google のみを使用する Firebase Authentication ログイン
- Menu 上のログイン導線と、専用ページではないログインモーダル
- Firestore でのユーザー別の名前、プラン、コイン、購入作品ID一覧、権限管理
- Firebase Console / Emulator UI からの管理者指定
- 管理者のみ操作できる `/admin` と、Firestore のメッセージ作成・編集・削除
- 画面上の改行と絵文字を保存する本文エディター、1件あたり最大4枚の Firebase Storage 画像
- 既存のコード内通常メッセージは移植せず、今後の通常メッセージを Firebase 管理にする

### 実装方針

- Firebase Web SDK を使用し、Authentication / Firestore / Storage を Local Emulator Suite と本番の両方に接続可能にする
- 未設定のローカルでもデモプロジェクト値によりエミュレーター検証を可能にする
- 初回ログイン時は `role: user`, `plan: none`, `coins: 10`, `purchasedWorkIds: []` でユーザー文書を作成する
- 本人が更新できる値は表示名のみとし、権限・プラン・コイン・購入作品IDは Security Rules で保護する
- `plan: none` はプラン名を表示しない。プラン変更とコイン購入は今後実装とし、今回は準備中UIを表示する
- 募金メッセージは既存 Redis API を維持し、Firebase の通常メッセージと表示時に統合する

### 変更予定のファイルと理由

- `lib/firebase/**`, `components/auth/**`: Firebase 初期化、認証状態、ログイン/設定UI
- `app/admin/**`, `components/admin/**`: 管理者専用ページとメッセージ編集UI
- `components/layout/**`, `components/ui/MessagePanel.tsx`, `app/globals.css`: 共通UIとメッセージ表示の組み込み
- `firestore.rules`, `storage.rules`, `firebase.json`, `.firebaserc`: アクセス制御とエミュレーター設定
- `.env.example`, `README.md`, `SPEC.md`: 開発/本番手順と正式仕様

### 影響範囲

- 全ページのサイドバーと固定ユーザー表示
- Message パネルの通常メッセージ取得元
- 新規URL `/admin`
- Firebase Authentication / Firestore / Storage の Security Rules

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- Local Emulator Suite で Google テストログイン、ユーザー初期化、管理者化、管理ページ制限、メッセージCRUD、画像4枚制限を確認する

### 懸念点・制約

- Firebase 本番プロジェクトの作成と Vercel への実値登録は README の手順で実施する
- プラン変更とコイン購入の決済・残高更新は今回対象外

---

## 対応する仕様

- `SPEC.md` 全体
- 特にトップページ再現、共通サイトフレーム、時間帯テーマ、各一覧・詳細ページ、問い合わせフォーム、SEO、アクセシビリティ
- 加えて、最新依頼によるトップページ構成変更、About の番号整列、キャラクター会話ロジック全面更新、時間帯イベント仕様変更、不在イベント追加

## 実装方針

- Next.js 14 App Router + TypeScript を新規構成する
- `yukimiworks-html-sample` の構造と寸法を基準に、トップページの見た目を CSS と再利用コンポーネントへ移植する
- サイト全体は `SiteFrame` を共通化し、ヘッダー、サイドバー、フッター、右カラム差し替えで全ページを構成する
- 時間帯テーマと特殊イベントは共通 hook / provider / データ定義で管理し、開発環境のみデバッグ UI とクエリ強制表示を有効にする
- キャラクター会話は時間帯別メッセージ、短時間連打判定、睡眠状態、不在イベントを含む状態機械として再設計する
- データ駆動を優先し、`works`、`news`、`links`、`portfolio`、`appServices` を配列管理して一覧と詳細へ反映する
- 問い合わせフォームは `react-hook-form` + `zod` + API Route + `lib/mailer.ts` で実装する
- サンプルフォルダの CSS / JS / 画像は直接参照せず、必要素材を `public` 配下へ移して利用する
- 依頼内容で仕様と異なる点は `SPEC.md` も合わせて更新する

## 変更予定のファイルと理由

- `package.json` ほか設定一式: Next.js / TypeScript / lint / build の実行基盤
- `app/**`: ルーティング、各ページ、API Route、グローバル CSS
- `components/**`: 共通レイアウト、レトロパネル、各ページ UI、テーマ UI、フォーム UI
- `data/**`: ページ表示とテーマ制御の元データ
- `lib/**`: 日本時間判定、バリデーション、メール送信
- `public/**`: ロゴ、キャラクター、アイコン、背景、ダミー画像などの実運用素材
- `next.config.js` または `next.config.mjs`: Cloudinary 画像許可など
- `SPEC.md`: 新しいトップ構成、会話仕様、イベント仕様の正式化

## 影響範囲

- 全ページのレイアウト、レスポンシブ、SEO メタデータ
- テーマ切り替えとイベント時の配色、アイコン、背景
- トップページのパネル順序と追加ポートフォリオプレビュー
- About 本文の番号表示形式
- キャラクターの画像差し替え、クリック無反応条件、吹き出し出現条件、連打判定
- 一覧ページのフィルターと URL クエリ同期
- 詳細ページの静的生成と構造化データ
- 問い合わせフォームの入力、送信、モーダル、API 応答
- 開発環境限定 UI の出し分け

## 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- `npm run dev` で主要ページ、モバイル幅、テーマ切り替え、フォーム送信 UI、キャラクター演出を手動確認

## 懸念点・制約・未確定事項

- 既存コードがほぼ存在しないため、実装は新規構築が中心になる
- 依存関係の取得にはネットワークアクセスが必要になる可能性が高い
- OGP 画像とファビコンは仕様に合わせた静的素材を新規作成する
- `SPEC.md` は今回の依頼で更新対象になるため、依頼差分のみ明示的に反映する

---

## 追加対応: 日記ページ

### 対応する仕様

- ユーザー依頼: 日記画面を追加し、`data/diary.ts` のデータ追加だけで記事を公開可能にする
- `SPEC.md` の既存の一覧・個別ページ、SEO、アクセシビリティの共通方針

### 実装方針

- `data/diary.ts` に日記の型、カテゴリー、サンプル記事、アイキャッチ未指定時の既定OGP画像を定義する
- 日記のURL用IDは、メッセージと同じ`YYYY-MM-DD HH:mm`形式の`publishedAt`から自動生成する
- 未来の`publishedAt`を持つ日記は一覧・詳細とも非公開とし、公開時刻を過ぎたリクエストで表示する
- `/diary` はWorks／Portfolioと共通のカテゴリータブ、アイキャッチ、タイトルを一覧表示し、`/diary/[id]` はタイトル・日付・カテゴリー・アイキャッチ・左揃え本文を表示する
- 日記ごとの静的生成とメタデータを設定し、アイキャッチ未指定時には既存の `/logo/open_graph.png` を表示・OGPに使用する
- 本文中のURLは自動リンク化し、取得可能なOGP情報は該当URLの直後にプレビューカードとして表示する
- 公開済みの日記は、サイドバーのWhat’s Newへ更新日時順で表示する
- サイドメニューへ日記への導線を追加する

### 変更予定のファイルと理由

- `data/diary.ts`: 日記データの追加元を一箇所にするため
- `app/diary/page.tsx`: 日記一覧を表示するため
- `app/diary/[id]/page.tsx`: 日記詳細と記事メタデータを表示するため
- `components/ui/DiaryBody.tsx`: 本文の自動リンク化とOGPプレビューを表示するため
- `lib/linkPreview.ts`: 外部ページのOGP情報を安全に取得するため
- `components/layout/Sidebar.tsx`: 日記一覧への導線を追加するため

### 影響範囲

- サイドメニューの表示順とモバイルメニュー
- 新規URL `/diary` と `/diary/[id]`

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- `/diary` とサンプル日記詳細で、OGP画像の代替表示と本文左揃えを確認する

### 懸念点・制約・未確定事項

- 日記の管理画面・会員限定化は今回の対象外とし、データファイルを直接編集して追加する

---

## 追加対応: 募金Webhook保存

### 対応する仕様

- ユーザー依頼: Stripe入金後の募金メッセージ保存を、Thanksページ到達ではなくWebhookで行う

### 実装方針

- Stripe Checkout Session 作成は既存の `/api/bokin/checkout` を維持する
- Stripe の `checkout.session.completed` Webhook を `/api/bokin/webhook` で受け取る
- `STRIPE_WEBHOOK_SECRET` と `stripe-signature` をHMACで検証し、Stripe由来のイベントだけ処理する
- 決済済み、完了済み、募金用metadataを満たすCheckout SessionだけRedisへ保存する
- 既存の processed session キーで二重保存を防止する
- `/bokin/thanks` は決済済みセッション確認とおみくじ表示に限定する

### 変更予定のファイルと理由

- `app/api/bokin/webhook/route.ts`: Stripe Webhook 受信と署名検証、保存処理
- `app/bokin/thanks/page.tsx`: Redis保存処理を削除し表示専用にする
- `README.md`: 本番環境変数とStripe Webhook endpoint設定を追記

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- Stripe CLIまたはStripeダッシュボードのテスト送信でWebhook到達とRedis保存を確認する

---

## 追加対応: Stripe Webhook分離（最終方針）

### 対応する仕様

- ユーザー依頼: 募金とアカウント購入のStripe Webhookを別々にする

### 実装方針

- 募金用 `/api/bokin/webhook` は `STRIPE_WEBHOOK_SECRET` で署名検証する
- 購入用 `/api/account/webhook` は `STRIPE_PURCHASE_WEBHOOK_SECRET` で署名検証する
- 共通の署名検証処理は再利用しつつ、受信イベントと障害範囲を分離する

### 変更予定のファイルと理由

- `app/api/bokin/webhook/route.ts`: 募金イベントだけを処理する
- `app/api/account/webhook/route.ts`: 購入・サブスクリプションイベントを処理する
- `.env.example`, `README.md`: 2 endpointと個別シークレットの設定を案内する
- `SPEC.md`: 購入専用Webhook endpointを正式仕様に反映する

### 影響範囲

- Stripeダッシュボードの2つのWebhook endpointと送信イベント設定
- 募金メッセージ、コイン付与、チケット契約状態の反映

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 募金用と購入用で別の環境変数を参照することを確認する

---

## 追加対応: カウンター実装

### 対応する仕様

- `SPEC.md` の Counter / Since パネル
- ユーザー追加依頼: 1 ブラウザ 1 日 1 回だけ計測し、Vercel 本番設定を README に記載する

### 実装方針

- カウンター総数は Upstash Redis に保存する
- クライアント側は `localStorage` に東京日付キーを保持し、その日未送信のときだけ `/api/counter` へ加算リクエストを送る
- Redis 未設定環境では `data/siteConfig.ts` の初期値を返して動作を壊さない

### 変更予定のファイルと理由

- `app/api/counter/route.ts`: 現在値取得と加算 API
- `lib/counter.ts`: Redis REST アクセスと初期値・表示整形の共通化
- `components/layout/Sidebar.tsx`: 表示更新と 1 日 1 回送信ロジック
- `README.md`: Redis の接続手順と環境変数設定
- `SPEC.md`: カウンター仕様の正式化

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

---

## 追加対応: アクキーシミュレーター可変生成パラメータと回帰比較

### 対応する仕様

- ユーザー依頼: 本来のアクキーシミュレーターへの影響をなくしつつ、デモページ用に API へ固定値ではなく指定値を渡せるようにする
- ユーザー依頼: 変更前後の 3D 情報・SVG 情報を保存し、差異があるファイルを自動で表示する
- ユーザー依頼: 差異があっても NG とはせず、最終判断は人間に任せる
- ユーザー依頼: テスト用イラストを後から追加できるフォルダを用意する

### 実装方針

- 現在 API 内にある固定値を共有デフォルト設定として定義する
- 既存シミュレーターは共有デフォルト設定を明示的に API へ送る
- API は設定未指定時も同じデフォルトを使い、既存呼び出しとの後方互換性を保つ
- 回帰確認スクリプトは `tests/acrylic/illustrations/` 配下の PNG を自動で対象にする
- baseline は変更前保存用、compare は変更後の再生成・差分表示用に分ける

### 変更予定のファイルと理由

- `lib/acrylicGenerationOptions.ts`: 共有デフォルト設定と API 入力の正規化を定義するため
- `components/works/AcrylicKeychainTool.tsx`: 既存ツールから固定デフォルト値を明示的に送るため
- `app/api/acrylic/preview/route.ts`: 可変設定を受け取り、未指定時はデフォルトで生成するため
- `app/api/acrylic/export/route.ts`: SVG生成にも可変設定を受け取り、未指定時はデフォルトで生成するため
- `tests/acrylic/illustrations/.gitkeep`: 回帰確認用 PNG の格納場所を用意するため
- `scripts/acrylic-regression.mjs`: 変更前後のプレビュー JSON と SVG を保存・比較するため
- `package.json`: 回帰確認スクリプトの npm script を追加するため

### 影響範囲

- 既存ページ `/works/acrylic-keychain-tool` の API 呼び出し
- `/api/acrylic/preview` と `/api/acrylic/export` の request body
- サーバー側のマスク生成、穴生成、アクスタ台座・ツメ生成
- 生成結果の自動比較フロー

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- テスト用 PNG 追加後に `npm run acrylic:baseline` と `npm run acrylic:compare`

### 懸念点・制約・未確定事項

- 現時点では回帰確認用 PNG が未投入のため、比較スクリプトはフォルダだけ確認し、実比較は画像追加後に行う
- 差分検出は失敗扱いにせず、差分があるファイル名を表示して人間が判断する

---

## 追加対応: アクキー側面の3D厚みレイヤー

### 対応する仕様

- ユーザー依頼: アクキー本体の厚み表現を、アクスタ土台と同じレイヤー表現で追加する
- ユーザー依頼: 側面レイヤーの色はアクスタ土台と同じ薄いグレーにする

### 実装方針

- 既存の `edge` / `back` / `highlight` レイヤーは維持する
- `/api/acrylic/preview` で透明アクリル本体のシルエットを薄いグレーにした `sideSrc` を追加生成する
- フロントでは `sideSrc` をステージサイズへ整形し、前面と背面のZ位置の間に複数枚並べて厚みとして表示する
- 背面が正対しているときは側面帯のopacityを落とし、背面ハイライトに暗い帯がかぶらないようにする
- SVG/export は今回の表示改善対象外のため変更しない

### 変更予定のファイルと理由

- `app/api/acrylic/preview/route.ts`: アクキー/アクスタ共通のプレビュー側面レイヤーを返すため
- `components/works/AcrylicKeychainTool.tsx`: 側面レイヤーをcanvas整形し、3D空間へ複数枚配置するため
- `app/globals.css`: 側面レイヤーのZ位置・見た目を定義するため
- `scripts/acrylic-regression.mjs`: 新しい `sideSrc` レイヤーも比較成果物に含めるため

### 影響範囲

- `/works/acrylic-keychain-tool` のプレビュー表示
- `/api/acrylic/preview` のレスポンス形状
- 回帰比較で保存されるプレビューレイヤー成果物

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`
- `npm run acrylic:compare`
- 通常ブラウザで回転時に薄いグレーの側面厚みが見えることを確認する

### 懸念点・制約・未確定事項

- baseline には `sideSrc` が存在しないため、今回の比較では新規レイヤーが missing として表示される想定
- VS Code のブラウザプレビューではCSS 3Dが正しく見えない可能性があるため、表示確認は通常ブラウザを基準にする

---

## 追加対応: アクキー本体の WebGL 描画化

### 対応する仕様

- ユーザー依頼: Chrome 固有の CSS 3D 合成問題を回避するため、アクキー本体を完全に WebGL で描画する
- ユーザー依頼: 前面 PNG と背面の白い PNG を、それぞれ WebGL メッシュの前面・背面へ貼り付ける

### 実装方針

- CSS の `preserve-3d` を使う PNG 重ね合わせを廃止する
- 透明ピクセルを破棄するテクスチャ付き平面を WebGL 内で前面・側面・背面の奥行きに配置し、既存の生成済み PNG レイヤーをそのまま再利用する
- イラストはアクリル前面ではなく背面の内側へ置き、外側の白い背面 PNG と背中合わせにする。半透明アクリル越しの合成を保つため、回転方向に応じて各面を遠方から手前へ描く
- canvas の表示比率は CSS 側へ任せ、WebGL 座標で縦横比を二重補正しない。厚みは従来の CSS 表示と同じ約10px相当にする
- 前後面の白縁・グレー縁はアクリル本体面と同じZ位置へ固定し、厚みの範囲外へ浮かないようにする。背面にも既存のグレー縁を重ねる
- 背面は透明アクリルを維持し、イラスト範囲にだけ従来の白押さえを置く。左向き回転時の白い反射は全体を弱い半透明にし、イラスト範囲だけ不透明度を上げる
- 背面の白押さえは隙間埋め後のアウトラインマスクを流用せず、元イラストのアルファマスクと完全一致させる。アクリル外形を作るマスク処理は変更しない
- 左向き回転時の白い反射は、アクリル全体を最大8%、イラスト範囲を最大18%まで下げる
- 側面PNGは細い内周帯ではなく前後の最外周と同じ `edgeMask` 全体から生成し、前後面の縁が側面形状から張り出さないようにする。背面のグレー縁は色を変えず合成強度を上げる
- アクスタの台座は正常に描画されている既存の専用実装を維持し、本体だけを WebGL canvas に置き換える
- WebGL が利用できないブラウザでは、誤った平面表示へフォールバックせず、利用不可のメッセージを表示する

### 変更予定のファイルと理由

- `components/works/AcrylicWebglPreview.tsx`: テクスチャ、板状メッシュ、回転・深度描画を担当するため
- `components/works/AcrylicKeychainTool.tsx`: DOM の PNG レイヤーを WebGL プレビューへ置き換えるため
- `app/api/acrylic/preview/route.ts`: 外周に影響させず、背面白だけを元イラストのアルファ形状から生成するため
- `app/globals.css`: 廃止する CSS 3D 用スタイルを削除し、canvas とエラー表示を定義するため

### 影響範囲

- 通常ページとデモページのアクキー／アクスタ本体プレビュー
- PNG 生成 API、SVG 書き出し、台座形状・操作 UI は変更しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`
- Chrome と Safari で、正面・側面・背面への回転、デモ／通常ページ、アクキー／アクスタを手動確認する

### 懸念点・制約・未確定事項

- WebGL を無効化したブラウザでは 3D 本体を表示できないため、明示的なエラー表示となる
- テクスチャにする PNG の内容と生成 API は変更しないため、発注用 SVG および既存のプレビュー生成結果には影響しない

---

## 追加対応: 缶バッジ3D表示の試作ページ

### 対応する仕様

- ユーザー依頼: イラストを読み込み、缶バッジ前面の曲面へ貼り付けられる試作ページを追加する
- ユーザー依頼: アクキーシミュレーターのドラッグ・慣性回転、左側ハイライト、右側の暗がりを引き継ぐ

### 実装方針

- 既存アクキーシミュレーターとは独立したクライアントコンポーネントとテスト用ルートを追加する
- 外部3Dデータや依存パッケージを使わず、WebGL Canvas内で前面の曲面・側面・裏面メッシュを生成する
- 平らで前面より一回り小さい裏板と、ほぼ平らな前面、両者を連続させる丸い外周リムで構成する。独立した側面帯は設けず、裏面は濃色のフラット面で描画する
- アクキーと同じ横方向だけのポインタードラッグと慣性、左側ハイライト・右側の暗がりの回転角計算を利用する。側面の左右明暗は裏面側でも反転させず、実際の回転方向で判定する。アクキーのアクリル層で使う半透明のグレー（RGB 142, 146, 158／alpha 56）を前面と外周リムへ乗算する。未選択時の前面・外周リムは白を基準色とする。前面は、最外周直前に置く左上の両端へ向かって細くなる白い縁ハイライトと、その約1/10の長さの右下ハイライト、右下へ向かう常時の薄い暗色オーバーレイで表現する。左向き時は前面・外周リムに左上から広くかかる白いグラデーションハイライトを適用し、右向き時の暗化はすべてのハイライトの後段で適用する。前面イラストは前面から外周リムの曲面へ連続して回り込ませ、背面平面には描画しない。裏面は濃色フラット背景のみで描画し、安全ピンは表示しない

### 変更予定のファイルと理由

- `components/works/CanBadgePreview.tsx`: 回転操作と缶バッジのレイヤー構成を実装するため
- `app/works/can-badge-simulator-demo/page.tsx`: 試作ページのルートとメタデータを追加するため
- `app/globals.css`: 試作ページおよび缶バッジの3D表現を定義するため

### 影響範囲

- 新規の試作ページのみ。既存アクキーシミュレーターの表示・API・書き出し処理には影響しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- ブラウザで前面、左右の側面、裏面、安全ピン、ドラッグと慣性を確認する

### 懸念点・制約・未確定事項

- 前面へ読み込んだ画像テクスチャを縦横比を保って貼り付ける。前面メッシュ外には描画されないため、画像のはみ出しはカットされる
- WebGLの深度値はカメラに近い前面を小さい値として扱い、裏面が前面を覆わないようにする

---

## 追加対応: 缶バッジ3Dプレビューの外部サイト移植サンプル

### 対応する仕様

- ユーザー依頼: プロジェクト内の缶バッジプレビューを外部サイトへ移植できるサンプルとしてZIP化する
- 既存の試作仕様: 画像読み込み、WebGL描画、横ドラッグと慣性回転、前面・リム・背面の表現を維持する

### 実装方針

- Next.js、React、プロジェクト内の共通ユーティリティへの依存を外し、HTML・CSS・JavaScriptだけで動くサンプルにする
- ページ内の `data-can-badge-preview` 要素ごとに初期化し、複数設置にも対応する
- 画像はブラウザ内のみで読み込み、外部送信を行わない
- READMEに起動方法、移植方法、DOM要件、ブラウザ条件を記載する

### 変更予定のファイルと理由

- `deliverables/can-badge-preview-sample/index.html`: 単体で確認できる導入例
- `deliverables/can-badge-preview-sample/styles.css`: 移植対象の見た目とレスポンシブ定義
- `deliverables/can-badge-preview-sample/can-badge-preview.js`: WebGLメッシュ、画像テクスチャ、ドラッグ・慣性回転の実装
- `deliverables/can-badge-preview-sample/README.md`: 外部サイトへの組み込み手順
- `deliverables/can-badge-preview-sample.zip`: 配布用アーカイブ

### 影響範囲

- `deliverables/` 配下の追加のみで、既存のページ、コンポーネント、API、データは変更しない

### 検証方法

- JavaScriptの構文チェック
- ZIPの整合性と収録ファイルの確認
- ローカルHTTPサーバー上で画像選択、ドラッグ回転、レスポンシブ表示、WebGLエラー表示を手動確認する
- 既存プロジェクトの `npm run lint`、`npx tsc --noEmit --pretty false`、`npm run build`

### 懸念点・制約・未確定事項

- WebGLとJavaScriptが有効な現行ブラウザを必要とする
- サンプルの背景は外部アセット依存を避けるためCSSで表現する

---

## 追加対応: アクスタ台座・ツメ形状の専用確認

### 対応する仕様

- ユーザー依頼: アクスタ用のツメ形状についても、アクキー同様に変更で変わらないことを確認したい
- ユーザー依頼: 差分があってもNGにはせず、人間が最終判断できるようにする

### 実装方針

- 既存のアクキー回帰比較とは別に、アクスタの台座・ツメだけを確認する npm script を追加する
- `tests/acrylic/illustrations/` 配下の PNG を自動対象にする
- `keychain.clearRadius` を複数値に振り、アクスタの `standBaseFrame` と主要PNGレイヤーのハッシュが変わらないか確認する
- 目視確認用のPNGとJSONは `tests/acrylic/current/stand-claw-check/` に保存し、コミット対象にはしない

### 変更予定のファイルと理由

- `scripts/acrylic-regression.mjs`: `stand-claw-check` モードを追加するため
- `package.json`: `npm run acrylic:stand-claw-check` を追加するため
- `tests/acrylic/README.md`: 確認手順と出力先を明記するため

### 影響範囲

- テスト用スクリプトと npm script のみ
- アプリ本体の生成処理、通常ページ、デモページには影響しない

### 検証方法

- `ACRYLIC_TEST_BASE_URL=http://127.0.0.1:3006 npm run acrylic:stand-claw-check`
- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`

---

## 追加対応: アクキーSVG生成時の円パーツ合成順序修正

### 対応する仕様

- ユーザー依頼: アクキーの円パーツ位置変更で、元イラスト側のSVGアウトラインが変わらないようにする
- ユーザー依頼: イラスト単体でSVGアウトラインを生成し、最後に円パーツをくっつけて1つのアウトラインとしてまとめる
- ユーザー依頼: 連結直線判定された箇所をフラグ付きで滑らかな曲線へ置き換える

### 実装方針

- `/api/acrylic/export` のイラスト本体の余白マスク生成を、円パーツ追加前に完了させる
- 円パーツは別マスクとして最後に合成し、イラスト本体側の輪郭抽出・平滑化へ影響させない
- SVGの内穴は従来通り円パスとして出力し、発注用SVGは1つの `<path>` にまとめる
- `SHOW_LONG_STRAIGHT_LINE_MARKERS` の長直線候補のうち、連結対象は黄色マーカーとして分類する
- `SMOOTH_CONNECTED_STRAIGHT_LINE_SEGMENTS` が `true` のとき、局所的に連続する連結直線だけを2点間のcubic曲線へ置き換える

### 変更予定のファイルと理由

- `app/api/acrylic/export/route.ts`: SVG生成のマスク合成順序を修正するため

### 影響範囲

- アクキーの「穴あり」SVGエクスポート
- デバッグSVGとZIP内の発注用SVG

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`
- `npm run acrylic:compare`

---

## 追加対応: アクキー/アクスタ デモページ

### 対応する仕様

- ユーザー依頼: デモページではサンプル画像を切り替えて、アクキー/アクスタの生成結果を確認できるようにする
- ユーザー依頼: デモページには画像読み込み機能を入れず、サンプル画像フォルダへ後から追加できる構成にする
- ユーザー依頼: アクキーは穴の位置とキャラクター周りのアクリル余白をモーダルで変更して再生成できるようにする
- ユーザー依頼: アクスタは台座幅とツメの横幅をモーダルで変更して再生成できるようにする
- ユーザー依頼: アクスタの台座高さとツメ位置は固定し、モーダルから設定不要にする
- ユーザー依頼: アクスタ平面プレビューにも、シンプル/安定それぞれの実生成アウトラインを表示する
- ユーザー依頼: 穴あり/穴なし、シンプル/安定の切替は維持する
- ユーザー依頼: SVG生成とAI生成ボタンを追加し、変更値をAPIへ渡せるようにする
- ユーザー依頼: デモページは導線を置かず、直リンクのみでアクセスする

### 実装方針

- 既存の `AcrylicKeychainTool` を props で通常モード/デモモードに分岐し、通常ページのデフォルト挙動は維持する
- デモモードでは `public/works/acrylic-keychain-tool-demo/samples/` 配下のサンプル一覧をページから渡す
- デモモードではサンプル選択時に公開PNGを取得して `File` として既存生成処理へ渡す
- 生成オプションは既存 `DEFAULT_ACRYLIC_GENERATION_OPTIONS` を初期値にし、デモモードだけユーザー変更値をAPIへ送る
- 余白変更は外側キャンバス余白ではなく、実生成のアクリル膨張量 `clearRadius` として扱う
- アクスタの台座高さ、最小高さ、奥行き、ツメ位置は送信時にもデフォルト値へ固定する
- アクスタ平面プレビューのアウトラインは、現在のシンプル/安定モードで生成済みの `edgeSrc` / `acrylicSrc` を重ねて表示する
- アクスタのツメはアウトライン膨張の対象にせず、底面位置に合わせて指定幅・指定長さの専用マスクとして合成する
- アクスタの台座横幅は `baseWidthPx` のピクセル指定を優先し、未指定時だけ従来の比率指定へフォールバックする
- アクスタのツメ横幅は `clawWidthPx` のピクセル指定を優先し、未指定時だけ従来の自動計算/比率指定へフォールバックする
- アクスタのツメ高さは `clawLengthPx` の固定ピクセル指定を優先し、未指定時だけ従来の台座奥行き由来/比率指定へフォールバックする
- 通常シミュレーターでは従来どおりツメ幅を自動計算し、デモでは初回アクスタ生成だけ従来の自動計算に任せ、返却された `standClawFrame.width` をpx指定値として保存して再調整に使う
- アクスタにもキャラクター周りの余白設定を追加し、API側でも `clearRadius` をアクスタ本体の外周余白として使う
- アクスタ平面プレビューは生成済みの `edgeSrc` / `acrylicSrc` を重ねず、元イラストと調整値に追従する余白輪郭線、台座、ツメだけで表示する
- 平面プレビューの余白ガイドは塗り面ではなく、元イラストのアルファから作った細い輪郭線として表示する
- 3Dプレビューと平面プレビューの台座位置は、どちらもAPIが返す `standBaseFrame.contactY` を基準にして揃える
- アクスタ平面プレビューの余白輪郭線は、フロント側で再計算せず、APIが実生成に使った `clearMask` から作った `standShapeGuide` を表示して底面特殊処理とのズレを防ぐ
- AI生成は現時点では専用APIを新規作成し、受け取った値を検証して未実装レスポンスを返す

### 変更予定のファイルと理由

- `components/works/AcrylicKeychainTool.tsx`: デモ用サンプル選択、設定モーダル、SVG/AI生成ボタンを追加するため
- `app/works/acrylic-keychain-tool-demo/page.tsx`: 直リンク用のデモページを追加するため
- `app/api/acrylic/ai-generate/route.ts`: AI生成ボタンが変更値をAPIへ渡せる受け口を追加するため
- `public/works/acrylic-keychain-tool-demo/samples/`: デモ用サンプルPNGを格納するため
- `app/globals.css`: デモ用UIと設定モーダルの表示を追加するため

### 影響範囲

- 通常ページ `/works/acrylic-keychain-tool` は props 未指定のため、ファイル選択と固定デフォルト値送信を維持する
- `/api/acrylic/preview` と `/api/acrylic/export` は既存の generationOptions 受け口を利用し、新規破壊的変更はしない
- Works一覧、作品データ、サイトナビゲーションにはデモページ導線を追加しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`
- 通常ページ側でデモ専用UIが出ないことをコード差分で確認する
- 可能であればローカルサーバーでデモページ表示とサンプル切替、設定変更後の再生成を確認する

### 懸念点・制約

- AI生成の中身は未実装のため、API受け口とボタン動作のみ作成する
- サンプルを追加する場合は、現時点ではデモページ内のサンプル配列にも追加が必要

---

## 追加対応: デモページのアクスタSVG生成

### 対応する仕様

- ユーザー依頼: デモページのアクスタにもSVG生成処理を追加する
- ユーザー依頼: ツメはアクキーの円形パーツと同じく、本体アウトライン生成後に最後へ合成して出力する
- ユーザー依頼: 台座も指定したピクセルサイズで出力する
- ユーザー依頼: 実装前に現行SVGを生成し、変更後もアクキーSVGが変化しないことを確認する
- ユーザー依頼: デバッグSVGでは台座を指定px直径の正円として、イラストSVGに被らない下位置へ入れる
- ユーザー依頼: 本番出力ではイラストPNG、イラストカットパスSVG、台座カットパスSVGの3ファイルに分ける
- ユーザー依頼: デモページからは本番出力を一旦出せない状態にする

### 実装方針

- 低レベルのマスク作成、境界抽出、SVGパス化、パス合成は既存の共通処理を使う
- アクキーとアクスタの組み立て関数は分け、アクスタ側では本体アウトラインとツメを合体したパス、台座パスを個別に構築する
- アクスタのツメはプレビューAPIと同じ指定値から角丸矩形マスクを作り、本体の余白アウトラインマスクと合体してからSVGパス化する
- アクスタの台座は `baseWidthPx` を直径として優先し、未指定時は既存比率設定へフォールバックする
- アクスタのデバッグSVGでは、本体カットパスと分離した正円台座パスを元イラストより下へ配置し、SVGキャンバス高さを必要分拡張する
- アクスタの本番ZIPでは、本体+ツメのカットパスSVGと、台座単体の正円カットパスSVGを別ファイルにする
- デモページのSVG生成ボタンはアクキー/アクスタ双方で表示し、通常ページは従来通りアクキーのみ書き出す
- 回帰比較スクリプトへアクスタSVGケースを追加し、実装後に退避済みの変更前アクキーSVGと比較する

### 変更予定のファイルと理由

- `app/api/acrylic/export/route.ts`: アクスタSVG生成、ツメ合成、台座SVG出力を追加するため
- `components/works/AcrylicKeychainTool.tsx`: デモページでアクスタSVG生成ボタンを有効化するため
- `scripts/acrylic-regression.mjs`: アクスタSVGの回帰生成対象を追加するため

### 影響範囲

- デモページのアクスタSVG生成
- `/api/acrylic/export` のリクエスト形式
- アクキーSVG生成経路は既存関数を維持し、出力差分がないことを確認する

### 検証方法

- 実装前に `npm run acrylic:compare` を実行し、`tests/acrylic/current` を `/private/tmp/yukimiworks-acrylic-before/current-before-stand-svg` へ退避済み
- 実装後に `npm run acrylic:compare` を実行する
- 変更前後のアクキーSVGを `cmp` で比較する
- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`

---

## 追加対応: メッセージパネル

### 対応する仕様

- ユーザー依頼: `sample/message-modal-sample.html` のメッセージモーダルを実装する
- ユーザー依頼: メインページのみ初期状態で開く
- ユーザー依頼: 閉じた状態の色はテーマに合わせ、通知数表示は不要
- ユーザー依頼: モーダルを廃止し、左サイドバーの Counter 上に小さなスクロールパネルとして配置する
- ユーザー依頼: 折りたたみ機能をなくし、Counter タイトルの両側に装飾マークを揃える
- ユーザー依頼: Message パネルだけ周囲を角丸にし、名前を非表示にして、アイコンと分単位の日時を設定可能にする
- ユーザー依頼: 当日分は「○分前」「○時間前」、過去分は日付のみで表示する
- ユーザー依頼: アイコンは円形に切り抜き、日時は日本時間の簡単な形式で編集できるようにする
- ユーザー依頼: 投稿に任意画像を設定できるようにし、一覧では右側に小さく表示する
- ユーザー依頼: 投稿クリックでツールチップを開き、アイコンと時間、メッセージ、画像の順に表示する
- ユーザー依頼: ツールチップの吹き出し形状を維持し、公開時刻が未来の投稿はその時間まで表示しない

### 実装方針

- `Sidebar` で `What's New` と `Counter` の間に共通メッセージパネルを表示する
- サンプルの投稿表示を、固定モーダルではなく通常フローの小型スクロールパネルへ移植する
- 配色は既存の `--site-*` CSS 変数を使い、時間帯テーマとイベントテーマに追従させる
- 投稿 author は廃止し、アイコンと `publishedAt` を任意の投稿メタデータとして扱う
- 投稿画像は `image` として任意設定し、一覧ではサムネイル、ツールチップでは大きめに表示する
- `publishedAt` は `YYYY-MM-DD HH:mm` の日本時間文字列として扱い、データ編集時にタイムゾーン指定を不要にする
- 日付表示はブラウザ側で現在時刻を参照し、東京日付が当日なら相対表示、それ以外は日付表示にする
- 現在時刻より未来の `publishedAt` を持つ投稿は描画対象から除外し、分単位の再判定で公開する
- ツールチップ外枠は吹き出しの三角を表示できるよう `overflow` を持たせず、中身だけスクロールさせる

### 変更予定のファイルと理由

- `data/messages.ts`: 表示メッセージをデータ化するため
- `components/ui/MessagePanel.tsx`: メッセージパネル本体を実装するため
- `components/layout/Sidebar.tsx`: メッセージパネルを Counter 上へ配置し、Counter タイトル装飾を揃えるため
- `app/globals.css`: サンプル形状を既存テーマ変数でスタイル化するため

### 影響範囲

- 全ページ左サイドバー内のメッセージ表示
- モバイル時のパネル表示順
- Counter タイトルバーの装飾表示

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- トップページとサブページでメッセージパネル配置、縦スクロール、Counter タイトル装飾を手動確認

---

## 追加対応: 深夜警告中のリンク制御

### 対応する仕様

- `SPEC.md` の深夜警告イベント
- ユーザー依頼: 深夜警告状態では `/` 以外の遷移先をトップページへ集約する

### 実装方針

- 深夜警告状態を参照する共通リンクコンポーネントを追加し、通常のページ遷移リンクは `/` 以外なら `/` へ向け替える
- すでに `/` 以外のページにいる状態で深夜警告へ切り替わった場合や直接アクセスした場合に備えて、共通レイアウトで `/` へ戻すガードを追加する
- ページ内アンカーや `mailto:` などの非ページ遷移リンクは対象外にして、アクセシビリティと基本操作を維持する

### 変更予定のファイルと理由

- `components/ui/RestrictedLink.tsx`: 深夜警告時の遷移先制御を共通化するため
- `components/theme/SleepWarningRouteGuard.tsx`: 深夜警告中の非トップページ滞在を防ぐため
- `components/layout/SiteFrame.tsx`: 全ページへガードを適用するため
- `app/**`, `components/**`: 既存のページ遷移リンクを共通リンクへ置き換えるため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

---

## 追加対応: カウンター記念番号モーダル

### 対応する仕様

- ユーザー依頼: 訪問者番号が `10000` ごとの場合は「記念すべき〇〇番目！めっちゃめでたい！」を表示し、クラッカー風エフェクトを出す
- ユーザー依頼: 訪問者番号が `1000` ごとの場合は「あなたは〇〇番目の訪問者です！おめでとう！」を表示する
- ユーザー依頼: 訪問者番号が全桁同じゾロ目の場合は「なんとゾロ目！すごいね！」を表示する
- ユーザー依頼: 優先順位は `10000ごと > 1000ごと > ゾロ目` とする
- ユーザー依頼: モーダルは番号を踏んだ本人だけに表示し、メッセージと右上の `×` ボタンのみで構成する
- ユーザー依頼: 一度モーダルを出したら Redis / Upstash にフラグを保存し、新しい記念番号判定までは再表示しない
- ユーザー依頼: スクロール判定関連は既存実装済みのため変更しない

### 実装方針

- Counter の `POST /api/counter` で増加した訪問者番号に対してのみ記念番号を判定する
- Redis 未設定時は永続フラグを保存できないため、記念番号モーダルは返さず既存カウンター表示のみ維持する
- Redis に最後に表示した記念番号を保存し、同じ番号以下では再表示しない
- クライアントは `POST` 応答に含まれる記念番号情報だけをモーダル表示し、`GET` では表示しない
- 10000 ごとの記念番号のみ、モーダル表示時に CSS のクラッカー風エフェクトを重ねる

### 変更予定のファイルと理由

- `lib/counter.ts`: Redis の記念番号判定・表示済みフラグ保存を追加するため
- `app/api/counter/route.ts`: `POST` 応答へ記念番号情報を含めるため
- `components/layout/Sidebar.tsx`: 記念番号モーダルとクラッカー風エフェクトを表示するため
- `app/globals.css`: 専用モーダルとクラッカー風エフェクトのスタイルを追加するため

### 影響範囲

- 全ページ共通のサイドバー Counter
- `POST /api/counter` の JSON 応答
- Redis / Upstash の Counter 関連キー

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

---

## 追加対応: Hanabi 形つき花火

### 対応する仕様

- ユーザー依頼: 花火の中心黄色をオレンジ寄りにし、猫・うさぎ・ハート・星の形を赤・オレンジ・ピンクでランダム表示する
- ユーザー依頼: 形つき花火は専用ボタンを押している間のみ出す
- ユーザー依頼: 形花火ボタンを押せるようにし、粒数を増やして迫力を出す
- ユーザー依頼: デフォルトで花火は2発ずつ、位置を離して出す
- ユーザー依頼: 2発の花火のタイミングをランダムで少しずらす
- ユーザー依頼: 形花火の別色粒は内側ではなく、メインの花火に混ぜて配置する
- ユーザー依頼: 小さな花火2つと、中央の大きな爆発後に下へ進み残像が残る花火パターンを追加する
- ユーザー依頼: 形花火を含む追加パターンは押している間ではなく、押すたびにオン/オフする
- ユーザー依頼: 花火モード中は `highlight-1.png` と `hair-highlight-1.png` を常に消す
- ユーザー依頼: 残像花火は一番高い場所に巨大な白っぽいものを置き、左右の小花火は通常オレンジにする
- ユーザー依頼: 残像花火は最後にキラキラさせず、下へなだらかに落ちる残像にする
- ユーザー依頼: 残像花火だけは3つ同時に打ち上げる
- ユーザー依頼: 通常の2発は高さ差を広げ、片方を比較的下に表示する
- ユーザー依頼: 残像花火の左右小花火はかなり下げた位置に表示する
- ユーザー依頼: 残像花火左右サイズをベースに、多色の小花火3発と白い直線残像粒を出すパターンを追加する
- ユーザー依頼: 通常の2発は左ばかり高くならないよう高さをランダムにし、多色花火は少し上目に配置する
- ユーザー依頼: 多色花火の白い帯は、中心からゆっくり残像を残して花火より少し大きめに伸び、ゆっくり消えるようにする
- ユーザー依頼: 通常花火は上寄りにし、片方は必ずオレンジ、もう片方は多色花火と同様の色を左右交互に出す
- ユーザー依頼: 形花火も左右交互にし、色は多色花火と同じパレットから両方ランダムにする
- ユーザー依頼: 多色花火は中心が上寄り、左右が真ん中寄りになるようにし、タイミングをさらにずらす
- ユーザー依頼: 赤・黄色・オレンジ・ピンク・紫・青の小花火を連続で打ち上げ、同時に3つ以上の爆発が存在しない新パターンを追加する
- ユーザー依頼: 連発花火の大きさは通常花火と同じにする
- ユーザー依頼: 連発花火は通常花火同様に残し、タイミング次第では4つ出てもよい
- ユーザー依頼: 連発花火は花火玉の上昇を描写せず、間隔を開けてランダムに爆発だけを出し続ける
- ユーザー依頼: 連発花火は3つを少しランダムにずらして連続で出し、その3つが消える前に次の3つを爆発させる
- ユーザー依頼: 残像花火と多色花火の左右花火をもう少し端に出す
- ユーザー依頼: 通常連発に多色花火を混ぜる15秒、多色2つ+中央形花火15秒、短間隔2発連発10秒、残像花火、白い2発連発10秒、巨大虹色花火のフィナーレパターンを追加する
- ユーザー依頼: 終幕前半2パートは同じ間隔で少し間隔を開け、残像花火後は消えるまで次を出さず、巨大虹色花火後は停止する
- ユーザー依頼: 巨大虹色花火は粒数を変えず、外側を虹色にして1つだけ出す
- ユーザー依頼: 終幕の各パートは粒がすべて消えてから少し間隔をあけて次へ進む
- ユーザー依頼: 終幕内の間隔が違う連続花火は通常の連続花火へ変更する
- ユーザー依頼: 最後の虹色花火前も、その前の花火が消えるまで少し待つ

### 実装方針

- 既存の通常花火モードは維持する
- 形つき花火ボタンの押下状態を React state で保持し、打ち上げ時だけ粒の生成パターンを切り替える
- 形状は canvas 粒の速度ベクトルを形状点から作り、既存の描画・消滅処理を再利用する
- 打ち上げは2発単位で左右に離した位置を生成する
- 形花火ボタンは pointer / mouse / touch 入力を拾い、押下中 state が分かる表示にする
- 2発目は短いランダム遅延を持たせ、同時すぎる見え方を避ける
- 形花火は外側色と差し色をパレットとして選び、差し色粒をメイン形状の粒へ混ぜる
- 追加パターンは排他的なトグルとして管理し、通常花火モードとは独立させる
- 残像花火は小型花火2発と中央落下粒子を1バッチで生成し、中央粒子のみ残像情報を持たせる
- 通常ハイライト2枚は花火モード中だけ opacity で非表示にする
- 残像花火は中央大玉だけ白系専用パレットを使い、左右の小花火は通常オレンジのパレットを使う
- 残像粒子は点滅を無効化し、長めの残像と強めの重力で下へ流す
- 残像花火の小2発と中央大玉は launchDelay を 0 にして同時に打ち上げる
- 通常/形の2発は上寄りと下寄りの targetY を生成して高さ差を出す
- 残像花火の左右小花火は画面高さの約35〜48%付近で開かせる
- 多色花火は赤・黄色・オレンジ・ピンク・紫・青のパレットから3発分を選び、対応する差し色を中心粒に使う
- 多色花火には非点滅の白い残像粒を全方向へ直線的に飛ばす粒群を混ぜる
- パターンボタンは3つになるため下段に並べ、花火モード切替は少し上段へ配置する
- 通常/形の2発は低い側を左右ランダムに割り当て、片側固定の高さ偏りを避ける
- 多色花火は targetY を上寄りにし、白い残像粒は低速・長寿命・長めの trailDuration にする
- 通常/形の2発は高い側を左右交互に割り当て、通常花火はオレンジ側も左右交互にする
- 形花火と通常花火のランダム色側は多色花火と同じパレットを使う
- 多色花火は中央1発を上寄り、左右2発を中段寄りにして、launchDelay を大きめにずらす
- 連発花火は `rapid` パターンとして追加し、ロケットを生成せず直接爆発を追加する
- 連発花火は3発セットを予約キューに積み、セット内は短いランダム間隔でずらして爆発させる
- 連発花火の次セットは前セットの粒が残っている間に始まるよう、約1.9〜2.5秒後に予約する
- 連発花火は通常花火と同じ burstScale、粒数、寿命を使う
- 残像花火と多色花火の左右 targetX は画面幅の約8〜22%、78〜92%へ寄せる
- フィナーレは `finale` パターンとして追加し、直接爆発キューで時間フェーズごとに花火を予約する
- フィナーレ開始時はパターン切替バージョンで開始時刻と予約キューを初期化する
- フィナーレ前半2パートは同じ3発セット間隔で少し余白を持たせる
- 残像花火後は描画中のロケット・爆発・粒・予約がなくなるまで待ってから白花火へ進む
- 巨大虹色花火は専用粒生成で粒数を固定し、外周粒へ虹色パレットを巡回適用する
- フィナーレ終端後は `finaleComplete` にして追加花火を停止する
- フィナーレは絶対経過時間ではなくステップ制御にし、各ステップの発火終了後に全粒子消滅と待機時間を確認して次へ進める
- フィナーレ内の連続花火は通常の3発セット間隔を再利用し、白花火も同じ間隔で出す

### 変更予定のファイルと理由

- `components/portfolio/HanabiScene.tsx`: 形つき花火の粒生成と押下中 state を追加するため
- `app/globals.css`: 形つき花火ボタンの配置と状態表示を追加するため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

---

## 追加対応: デバッグ用キリ番表示とスマホ表示順

### 対応する仕様

- ユーザー依頼: デバッグメニューにキリ番判定を出すボタンを追加する
- ユーザー依頼: デバッグメニューでは `10000ごと`、`1000ごと`、`ゾロ目` の3種類を出せるようにする
- ユーザー依頼: ポートフォリオ画面や成果物画面など、スマホ版ではデスクトップのメインコンテンツを Menu の下に表示する
- ユーザー依頼: スクロール判定関連は変更しない

### 実装方針

- デバッグボタンは実カウンターや Redis を更新せず、クライアントイベントで3種類の記念番号モーダルだけを表示する
- スマホ時は `.main-column` 直下の通常コンテンツを `Menu` 直下の order に変更する
- トップページ内の `Portfolio` / `Works` / `Link` など既存の個別 order は維持する

### 変更予定のファイルと理由

- `components/theme/ThemeDebugPanel.tsx`: デバッグメニューへキリ番表示ボタンを追加するため
- `components/layout/Sidebar.tsx`: デバッグイベントを受け取って記念番号モーダルを表示するため
- `app/globals.css`: スマホ時のメインコンテンツ表示順を調整するため

### 影響範囲

- 開発時のデバッグメニュー
- スマホ幅の全ページ共通レイアウト順序

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`

---

## 追加対応: ポートフォリオ HTML 作品

### 対応する仕様

- ユーザー依頼: `public/portfolio/hikage.png` を使い、時間帯で背景色と装飾が切り替わる HTML 作品を追加する

### 実装方針

- `data/portfolio.ts` に HTML 作品として 1 件追加する
- `components/portfolio/` に専用レンダラーを追加し、夜間は暗い背景と月・星、昼間は白背景と下部の十字星を描画する
- 粒と月は背景 canvas / 前面 canvas に分けて描画し、`hikage.png` と同じ矩形フレーム内に収めてはみ出しを防ぐ
- 粒データは定数化し、数・位置・サイズ・点滅タイミングを手で調整しやすい形で管理する
- ぼかし、影、発光アニメーションは使わず、粒ごとの単純なフェードだけに絞ってスマホ負荷を下げる
- HTML 作品は画像と違って自然なサイズを持たないため、一覧とモーダルで専用の表示枠を必ず与える
- `fill` と `height: 100%` の連鎖に頼らず、作品側が `aspect-ratio` か `width` / `height` を持つようにする

### 変更予定のファイルと理由

- `data/portfolio.ts`: 作品データを登録するため
- `components/portfolio/PortfolioHtmlComponents.tsx`: HTML 作品レンダラーの登録先として使うため
- `components/portfolio/HikageScene.tsx`: 作品本体の描画ロジックを実装するため
- `app/globals.css`: 背景、月、星、十字星の見た目を定義するため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

---

## 追加対応: ポートフォリオ個別ページ

### 対応する仕様

- ユーザー依頼: ポートフォリオ作品をモーダルに加えて個別ページでも閲覧できるようにする
- ユーザー依頼: モーダル詳細の右下に「ブラウザで見る」ボタンを追加する
- ユーザー依頼: 個別ページではタイトル、HTML または画像、詳細の順に表示し、詳細は常時表示にする

### 実装方針

- 作品ごとの個別ページは `app/portfolio/[id]/page.tsx` を追加し、既存の `portfolioItems` を元に静的生成する
- モーダル表示の既存動線は維持し、詳細欄の右下に個別ページへの遷移ボタンだけを追加する
- 個別ページ側ではモーダルのアコーディオンを使い回さず、作品情報を常時表示する専用レイアウトにする
- 画像作品と HTML 作品の両方を既存の `PortfolioMedia` で再利用し、見た目の差異はページ用スタイルで吸収する

### 変更予定のファイルと理由

- `data/portfolio.ts`: 個別ページルートに使う URL を作品 ID ベースへ正規化するため
- `components/ui/PortfolioGallery.tsx`: モーダル詳細内に「ブラウザで見る」導線を追加するため
- `app/portfolio/[id]/page.tsx`: ポートフォリオ個別ページ本体を実装するため
- `app/globals.css`: 新しい導線ボタンと個別ページ表示用スタイルを追加するため

### 影響範囲

- `/portfolio` のギャラリー一覧とモーダル詳細 UI
- `/portfolio/[id]` の新規静的ページ
- ポートフォリオ作品データの内部リンク先

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

### 懸念点・制約・未確定事項

- 既存データの `href` は一覧トップを指しているため、作品 ID ごとの個別ページへ揃える必要がある
- HTML 作品はサムネイルと本体表示でサイズ制御が異なるため、個別ページでの横幅制御を CSS で確認する

---

## 追加対応: ポートフォリオ HTML 作品「猿でもシェイクスピア」

### 対応する仕様

- ユーザー依頼: `public/portfolio/saru-demo/saru.png` をサムネイルに使い、`saru-demo` の HTML 作品を追加する
- ユーザー依頼: レベル切り替え、文字固定、シェイク、クリア判定、クリアモーダルを持つゲームを実装する
- ユーザー依頼: 一番下に `Xに投稿` ボタンを置き、スクリーンショット投稿可否の実装条件を事前に整理する

### 実装方針

- `portfolio` 側の HTML 作品として追加し、既存の HTML 作品レンダラーに新しい専用コンポーネントを登録する
- ゲーム状態はクライアントコンポーネント内で完結させ、レベルごとの目標語、固定可能数、UI文言を定数で管理する
- 文字はカタカナ 1 文字ずつのボックスとして表示し、固定可能なレベルのみクリックで固定 / 解除できるようにする
- `シェイク` 時は固定されていない文字だけをランダム再抽選し、完成時には小さなモーダルを表示する
- `Xに投稿` は直接の画像添付投稿がクライアント単体では困難なため、今回は制約を明示するボタン挙動に留める

### 変更予定のファイルと理由

- `data/portfolio.ts`: 新しい HTML 作品データを登録するため
- `components/portfolio/PortfolioHtmlComponents.tsx`: 新しい HTML 作品レンダラーを登録するため
- `components/portfolio/SaruDemoScene.tsx`: ゲーム本体を実装するため
- `app/globals.css`: ゲーム用レイアウト、文字ボックス、モーダル、案内ボタンの見た目を追加するため
- `plan.md`: 今回の実装方針と制約を記録するため

### 影響範囲

- `/portfolio` 一覧のカード、モーダル、個別ページ
- HTML 作品レンダラーの型と分岐
- モバイル時の HTML 作品表示高さとボタン配置

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`

---

## 追加対応: Portfolio カテゴリ統合

### 対応する仕様

- ユーザー依頼: `Games` ページとメニューはなくし、`Portfolio` にイラスト・HTMLアート・ゲームのカテゴリを持たせる
- ユーザー依頼: カテゴリは `kind` とは別管理にし、`Portfolio` 一覧で絞り込みできるようにする
- ユーザー依頼: `saru-demo` は `Portfolio` 側に残し、既存リンクを維持する

### 実装方針

- `portfolioItems` に表示用カテゴリを追加し、`kind` は描画方式の判定専用として分離する
- `PortfolioGallery` にカテゴリフィルター UI を追加し、一覧のカード表示だけを切り替える
- `Games` のメニュー・専用データ・専用ページは削除し、`saru-demo` は `/portfolio/saru-demo` で引き続き表示する

### 変更予定のファイルと理由

- `data/portfolio.ts`: カテゴリ定義と各作品のカテゴリ設定を追加するため
- `components/ui/PortfolioGallery.tsx`: カテゴリ絞り込み UI を追加するため
- `components/layout/Sidebar.tsx`: `Games` メニューを削除するため
- `app/globals.css`: カテゴリフィルターの見た目を追加するため
- `app/games/page.tsx`, `app/games/[id]/page.tsx`, `data/games.ts`: 不要になったため削除するため

### 影響範囲

- サイドバーのメニュー表示
- `/portfolio` 一覧の絞り込み UI
- `/games` ルートの削除

### 検証方法

- `npm run lint`
- `npm run build`

---

## 追加対応: What's New 自動差し込み

### 対応する仕様

- ユーザー依頼: What's New に手動ニュースだけでなく、公開日付きの Works / Portfolio 追加情報を自動表示する
- ユーザー確認: `date` が設定されているもののみ表示し、同日では手動ニュースを優先する
- ユーザー確認: 自動追加分はニュース一覧で「その他」として表示し、個別ニュースページは作らず、リンク先は成果物またはポートフォリオ本体にする

### 実装方針

- `data/news.ts` に手動ニュース配列と画面表示用の合成ニュース配列を分けて定義する
- Works / Portfolio から `date` がある項目だけを「その他」カテゴリの自動ニュースとして生成する
- 表示用配列は日付降順にし、同じ日付では手動ニュース、Works、Portfolio の順に並べる
- ニュース個別ページの生成・取得は手動ニュースのみを対象にする

### 変更予定のファイルと理由

- `data/works.ts`: Works に公開日を設定できる型を追加するため
- `data/news.ts`: 手動ニュースと自動ニュースの合成処理を追加するため
- `components/layout/Sidebar.tsx`: What's New のリンク先を記事種別に応じて切り替えるため
- `components/ui/NewsCard.tsx`: ニュース一覧カードのリンク先を記事種別に応じて切り替えるため
- `app/news/page.tsx`: 合成ニュース配列で一覧とカテゴリフィルターを表示するため
- `app/news/[id]/page.tsx`: 個別ページ対象を手動ニュースのみに限定するため
- `SPEC.md`: 新しいニュース表示仕様と Works 公開日を正式化するため

### 影響範囲

- サイドバーの What's New 表示
- `/news` 一覧とカテゴリフィルター
- `/news/[id]` の静的生成、SEO、構造化データ
- Works / Portfolio のデータ追加運用

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

---

## 追加対応: Portfolio HTMLアート `kokoro`

### 対応する仕様

- ユーザー依頼: `public/portfolio/kokoro` の素材を使って HTMLアート作品を `Portfolio` に追加する
- ユーザー依頼: `base.png` の上に `eye1.png`、下に `wing.png`、`bg.png` の順で重ねる
- ユーザー依頼: 背景は朝・昼は白、夜・深夜は `rgb(187,184,230)` とし、時間判定は既存テーマと同じにする
- ユーザー依頼: `wing` の位置は手動調整しやすくする

### 実装方針

- `data/portfolio.ts` に HTMLアート作品として `kokoro` を追加する
- `components/portfolio/` に専用レンダラーを追加し、`useTimeTheme` の `theme` を参照して背景色を切り替える
- `base`、`eye1`、`bg` は同寸法なので、同じフレームへ絶対配置してぴったり重ねる
- `wing` は別寸法のため、相対位置・相対幅の定数で管理して手調整しやすくする

### 変更予定のファイルと理由

- `data/portfolio.ts`: 作品データとレンダラー ID を追加するため
- `components/portfolio/PortfolioHtmlComponents.tsx`: 新しい HTMLアートレンダラーを登録するため
- `components/portfolio/KokoroScene.tsx`: 作品本体を実装するため
- `app/globals.css`: `kokoro` 用レイアウトと重ね順のスタイルを追加するため

### 検証方法

- `npm run lint`
- `npm run build`

---

## 追加対応: Works ツール開発「アクキー確認ツール」

### 対応する仕様

- ユーザー依頼: Works 内に、アクキーの見た目を確認できる専用ページを追加する
- ユーザー依頼: 画面上へ PNG をドラッグし、透過部分の周りへ透明領域を作り、その外側に白いハイライトを付ける
- ユーザー依頼: イラストの非透過部分だけに `mix-blend-mode: multiply` 相当の暗さをかけ、透明領域・ハイライト・背景へ色を載せない

### 実装方針

- `works` のツール開発カテゴリに新規項目を追加し、既存の `/works/[id]` 詳細導線を使う
- 詳細ページでは対象 ID のみクライアントコンポーネントを差し込み、PNG ドラッグ&ドロップとファイル選択を受け付ける
- Canvas で PNG のアルファマスクを抽出し、マスク膨張でアクリル透明領域と白い外周ハイライトを描画する
- 元画像はアルファ部分だけ別 Canvas に描き、CSS の `mix-blend-mode: multiply` と透明度で背景に馴染ませる

### 変更予定のファイルと理由

- `data/works.ts`: ツール開発カテゴリの成果物として追加するため
- `app/works/[id]/page.tsx`: 対象詳細ページに専用ツールを表示するため
- `components/works/AcrylicKeychainTool.tsx`: PNG 読み込みとアクキー見た目生成を実装するため
- `app/globals.css`: ツール画面、ドラッグ領域、プレビュー表示を既存デザインに合わせるため
- `public/works/acrylic-keychain-tool.svg`: Works 一覧用のサムネイルを追加するため

### 影響範囲

- `/works` 一覧、カテゴリ絞り込み
- `/works/acrylic-keychain-tool` 詳細表示
- クライアント側 Canvas / File API を使うブラウザ表示

### 検証方法

- `npm run lint`

## 追加対応: アクキー確認ツール SVG/API 書き出し

### 対応する仕様

- ユーザー依頼: アクキー作成処理はHTML/ブラウザ側のまま維持する
- ユーザー依頼: SVG作成処理だけサーバーAPIにする
- ユーザー依頼: アクキー作成後に「このまま発注する」ボタンを追加する
- ユーザー依頼: 既存のアクキー作成処理で作ったアウトラインを再利用し、処理が二重にならないようにする
- ユーザー依頼: 当初はPNGとSVGをzipにまとめる想定だったが、一旦zip出力を停止してSVG単体にする
- ユーザー依頼: まずは業者連携前にSVG化できることを証明し、`npm run dev`でAPIをテスト可能にする
- ユーザー依頼: SVGだけを出力し、制御点を赤く表示する

### 実装方針

- 既存のCanvasプレビュー生成処理は維持し、マスク生成時にSVG用カットラインの境界点列を`PreviewState`へ保持する
- 「SVGを書き出す」ボタン押下時は、配置済みイラストPNGをAPIへ送信する
- `app/api/acrylic/export/route.ts`を追加し、受け取ったPNGと境界点列からサーバー側で点を整えてSVG文字列を作成する
- 二重の丸以外のアウトラインは、境界点から外向き角をQ曲線化する基本的な仕組みに戻す
- 穴ありの場合は境界点列から穴を再現せず、HTML側で決定した穴の中心・半径をAPIへ渡し、SVG側で正円パスとして出力する
- 内側の穴は上下左右4点を基準にCベジェで正円化し、外側の穴まわり上半分はHTML側で決定した外側円形データから3点相当のなだらかな曲線として出力する
- API側でSVG単体を返し、Q/C曲線の制御点を赤い点としてSVG内に描画する
- 制御点間の直線がSVG枠へ収めたサイズ比例のしきい値を超える場合、その直線だけ青く重ねて表示する
- ほぼ並行な長い直線が連続する場合は青線表示を両端へまとめ、時計回りに見た直線間の非直線部分に該当する制御点だけを一つおきに緑で表示する
- 直線同士が隣接する箇所は緑判定を行わず、直線を構成する端点も緑表示から除外する。緑は赤と同じ制御点の色違いとして表示する
- 業者別の形式調整や外部API連携は今回の範囲外とし、SVG化の証明に必要な最小構成に留める

### 変更予定のファイルと理由

- `components/works/AcrylicKeychainTool.tsx`: SVG用API呼び出しとSVGダウンロードボタンを追加するため
- `app/api/acrylic/export/route.ts`: SVG生成とSVG単体レスポンスを行うサーバーAPIを追加するため
- `app/globals.css`: 追加ボタンと状態表示を既存UIに合わせるため
- `plan.md`: API追加を含む複数ファイル変更の方針を記録するため

### 影響範囲

- `/works/acrylic-keychain-tool` のクライアント側ツール操作
- `/api/acrylic/export` のローカルdev/Vercel PreviewでのPOST API
- ブラウザのBlob APIを使ったSVGダウンロード

### 検証方法

- `npm run lint`
- `npm run build`
- `npm run dev`でAPIが起動できることを確認する
- `npx tsc --noEmit`
- `npm run build`

## 追加対応: SVG生成をサーバー側画像解析方式へ変更

### 対応する仕様

- ユーザー依頼: イラストをサーバーへ送り、SVG生成はサーバー側で行う
- ユーザー依頼: HTMLと同じ方式で二重の丸の位置を決め、下部を下に伸ばす処理も維持する
- ユーザー依頼: イラスト外周を膨らませてアウトラインを作成する
- ユーザー依頼: 内側を向いた直角より鋭い角はそのまま残し、外側を向いた角はなだらかな曲線に変換する

### 実装方針

- クライアントは発注時に合成PNGと、配置済みイラストPNG、穴あり/なしモードをAPIへ送信する
- APIは配置済みイラストPNGのアルファを読み取り、サーバー側でベースマスク、穴位置、下部接続、クリアランス膨張マスクを再作成する
- SVGパスはサーバー生成マスクから境界を取り、二重円以外の外周は基本的なQ曲線の制御点付きアウトラインとして出力する
- 境界点を制御点として表示し、複雑なギザギザ削除や区間解析は行わず、アウトラインの元になる点を確認できる状態にする
- 直線部分と二重円部分は除外し、外周の制御点のうち前後3点の関係で内側へ折れている点だけを緑で表示する。長い直線の両端に位置する制御点は緑表示から除外する
- 黄色表示を戻し、長い直線同士が端点で接続または短いピンク区間を挟んで近接し、ほぼ同じ向きで連続する黄色グループを `opIndex` つきで保持する。その同じ黄色グループ範囲だけを、実際のアウトラインパス上でも端から端まで1本の直線にまとめる
- 青線または黄色線として判定された直線に `Q` 曲線が隣接する場合、短いピンク直線を1本挟んで `Q` 曲線が続く場合、または赤い `Q` 制御点自体が青/黄色直線の端点に近い場合だけ、その `Q` の制御点と手前の短いピンク線を削除する。青/黄色直線の元の長さは変えず、削除後の次の命令開始点だけを元の直線端に合わせる
- 実SVGでは直線端のあとに `L→L→Q` と短い直線が複数挟まるケース、または `Q` の制御点ではなく終点側が横に逃げるケースがあるため、直線端から近い `Q` は制御点方向と終点方向の両方を見て、不要な制御点として削除する
- 直線端からごく短く、直線方向とは違う方向へ逃げる短い `L` 直線も、次の点が近い場合だけ不要な折れとして削除し、青/黄色直線から次の点へ直接つなぐ
- `REMOVE_INNER_CONTROL_POINTS` が有効な場合のみ、くぼみ判定で緑になった制御点そのものを点列から削除し、残った点を使って後続のパス生成を行う
- 制御点マーカーは `detectConcavities(...)` の検出結果を `Set` 化し、`Q` 曲線の制御点だけでなく元の `pathPoints` 上の角点も表示する。くぼみとして判定された鋭角の中心点だけを緑、それ以外を赤で表示する。くぼみ判定は内向きの角のうち、前後点が作る角度が `CONCAVITY_MAX_ANGLE` 以下の鋭角に限定する。緑線や補助線は追加せず、点の色分岐だけでくぼみ検出を確認する
- 二重円以外の外周は、緑のくぼみ中心点が2点以上ある場合、緑点をアンカーとして区間分割する。各区間内の `pathPoints` は通過点ではなくふくらみ方向と量を測るサンプルとして扱い、緑点から緑点までを同じ側に制御点を置いた三次ベジェ `C` でつなぐ。ふくらみ方向が途中で反転する場合だけ少数区間に分割する
- 緑点間の三次ベジェ近似は、生成した曲線と区間内の赤点との最短距離をサンプリングで測る。最大誤差が `BASE_CURVE_FIT_MAX_ERROR` を超える場合は、最も離れた赤点で区間を2分割し、上限回数まで再帰的に再フィットする
- 再フィットで分割された三次ベジェ同士は、共有点の左右ハンドルを平均接線方向へ揃え、分割点が尖って見えないようにする
- 比較確認用に `ENABLE_STRAIGHT_LINE_PROCESSING` を `false` にすると、直線候補の結合、直線端付近の制御点削除、RDP簡略化、滑らか区間の `L` 変換を無効化し、くぼみ関連の処理はそのままにする
- `ENABLE_STRAIGHT_LINE_PROCESSING` が `true` の場合は、隣接する2点間の距離がしきい値以上の線だけを長い直線区間として検出し、その両端をくぼみ判定から保護する。複数点をまたいで両端を結ぶ直線判定は行わない。削除後の点列でも直線区間を再検出し、直線区間の両端をスムージングの区切り点に追加して、直線が曲線へ吸収されないようにする
- 緑の制御点表示は、直線保護用の `protectedPointKeys` を渡さないくぼみ判定結果を使う。これにより、削除対象から保護された直線端点でも、形状としてくぼみなら緑点として確認できるようにする
- `SHOW_LONG_STRAIGHT_LINE_MARKERS` が `true` なら連続していない長い直線区間を青で表示し、`SHOW_CONNECTED_STRAIGHT_LINE_MARKERS` が `true` なら直線区間同士がピンクのパスを挟まず連続している区間を黄色の `connectedStraightLines` として表示する。連続直線は青側には含めず、表示上の分類のみで実際のパス生成は変更しない
- 長い直線区間を青/黄色候補にする前に、その両端から次の緑くぼみ点までの点列方向を確認する。両側とも直線方向から `STRAIGHT_TO_CONCAVITY_STEEP_MIN_ANGLE` 以上急に曲がる場合、または直線端点自体が緑点の場合は直線候補を残し、どちらか片側でも緩い場合は直線候補から外す
- 内側点削除は、元の `pathPoints` に対して先に `detectConcavities(...)` を実行し、緑点として判定されたくぼみ中心点だけを削除する。短辺条件による別ロジック削除や反復削除は行わず、表示上の緑点と実際の削除対象を一致させる
- 処理順は、元の `pathPoints` に対するくぼみ判定、緑点だけの削除、削除後 `pathPoints` に対する再くぼみ判定、緑点アンカーを使ったスムージングの順にする。くぼみ判定自体では赤点を追加削除しない
- `DEBUG_OUTPUT_PRE_SMOOTHING_PATH` を `true` にすると、緑点削除と削除後くぼみ判定の直後、スムージング前の `pathPoints` をそのまま線で結んだ確認用SVGを出す
- `DEBUG_OUTPUT_RAW_BASE_MASK_PATH` を `true` にすると、隙間埋め・穴追加後、`clearRadius` による最終アクリル余白の膨張前の `keychainMask` をそのまま外周ベクター化して返す。不要なアウトラインが発生する段階を切り分けるための確認用フラグとする
- `DEBUG_OUTPUT_HOLE_FILL_TARGET_MASK_PATH` を `true` にすると、`ENABLE_NARROW_EXIT_AREA_FILL` が実際に `filledBaseMask` へ追加する膨張済みパッチ領域だけを青く塗りつぶした確認用SVGとして返す。`false` の場合は青表示へ切り替えず、既存の最終カットパス生成へ進む
- SVG出力APIでは `fillNarrowTransparentGaps` を使わず、通常経路では `filledBaseMask` をそのまま次工程へ渡す。`DEBUG_OUTPUT_NARROW_EXIT_AREA_MASK_PATH` と `DEBUG_OUTPUT_PRE_SMOOTHING_PATH` が `true` の場合は、スムージング前の確認用SVGに、`filledBaseMask` を膨張して狭い出口を仮に閉じたあと、穴埋めで `dilatedMask` から追加された大きな閉領域だけを青い補助パスとして重ねる
- `ENABLE_NARROW_EXIT_AREA_FILL` を `true` にすると、青判定した閉領域をさらに膨張し、膨張後穴埋めマスク内に収まる範囲だけ `filledBaseMask` へ合成して、既存のパス生成を維持したまま以降のキーホール追加・最終余白生成に渡す
- HTMLプレビュー側は軽さを優先し、従来の `fillNarrowTransparentGaps` を使用する
- HTMLプレビュー側で小さな穴埋め残りが出る場合に備え、`fillNarrowTransparentGaps` の判定半径だけ `HTML_PREVIEW_GAP_CLOSE_RADIUS_MULTIPLIER` で広げる。複雑な領域判定は追加しない
- HTMLプレビューの背面色レイヤーは、元の `baseMask` ではなく穴埋め済みの `gapClosedBaseMask` を使い、穴埋め後に広がった領域が白く抜けて見えないようにする
- SVG出力APIは `debug` フラグで返却形式を切り替える。`debug: true` は現状の確認用SVGを返し、`debug: false` は背景や制御点を含まないピンクのカットパスだけのSVGと元PNGをZIPにまとめて返す
- 最終出力の目視確認では制御点マーカーを非表示にし、アウトラインの線そのものだけを確認できる状態にする
- 二重円の上半分と内側穴は境界追跡に頼らず、計算した中心・半径から正円として出力する
- アウトライン確認用に、SVG内へ元イラストPNGを同じサイズで最背面に埋め込み、カットラインとの差を見られるようにする

---

## 追加対応: Portfolio HTMLアート `maid`

### 対応する仕様

- ユーザー依頼: `public/portfolio/maid/base.png` をベースに HTML作品を作る
- ユーザー依頼: `base.png` の裏へ同じ表示サイズで `eye-highlight.png`、`eye.png`、`eye-hole.png` の順に重ねる
- ユーザー依頼: 一番奥の背景は常に白にする
- ユーザー依頼: 画像読み込みが重い時に、軽いcanvasだけが先に描画されないようにする
- ユーザー依頼: 背景の一番奥に `rgb(206,206,206)` の小さなドットを斜め配置で敷き詰め、スマホでも右下へ進み続けて見えるループにする
- ユーザー依頼: `wind.png` を背景ドットの上に表示し、`kokoro` の `wing.png` と同様に右支点でゆっくり動かし、クリック/ドラッグで動かせるようにする
- ユーザー依頼: `star.png` を3つ別々に回転配置し、すべて同じ速さでゆっくり右回転させる。配置場所と大きさは個別に手動調整できるようにする
- ユーザー依頼: PC版のみ、右上の星クリック後にこのページ内のマウスカーソルを `star.png` 由来の見た目へ変更し、星ホバー時は手ポインターにしない
- ユーザー依頼: 羽を触っている間は目の横方向移動を禁止し、ドラッグ中のみ目を上下させ、反発中は離した時点の目位置を保持する
- ユーザー依頼: 羽を離してから目線が戻るまでの間隔を長めにし、目の追従ラグはなくす
- ユーザー依頼: キャンバス内でマウス移動またはタッチ開始した時、`eye.png` を素早くその方向へ移動し、キャンバス外ではしばらくその位置で静止させた後、スクロール中心とキャンバス位置に応じてゆるやかに上下へ動かす
- ユーザー依頼: スクロール中心による外側視線で下を見る場合のみ、下方向の上限を元画像px相当で `2` 程度に収める
- 実ファイル確認: `public/portfolio/maid/wind.png` は存在せず、`public/portfolio/maid/wing.png` が存在するため、現時点では `wing.png` を風レイヤーとして使用する

### 実装方針

- `data/portfolio.ts` に HTMLアート作品として `maid` を追加する
- `components/portfolio/` に専用レンダラーを追加し、全レイヤーを同じ `669 / 1000` のステージへ絶対配置する
- 必要なPNGレイヤーの読み込み完了を数え、準備ができるまでは白背景だけを表示してcanvasや画像レイヤーを隠す
- 最背面の疑似要素に繰り返しドット背景を敷き、スマホでも動くように `requestAnimationFrame` でCSS変数を更新して疑似要素を右下へ移動させる
- ドットの大きさと間隔はコンテナ幅基準の `cqw` で指定し、個別ページは個別ページの表示サイズのまま、作品サイズに対するドット比率をモーダルと揃える
- 風レイヤーは背景ドットより前、人物レイヤーより後ろへ置き、右側を `transform-origin` にして `requestAnimationFrame` による常時スロー揺れとドラッグ後の戻りアニメーションを実装する
- 風レイヤー位置とクリックエリアは `MaidScene.tsx` の定数で調整できるようにし、クリックエリアは初期確認用に赤表示する
- 星は `MaidScene.tsx` の `STAR_ITEMS` で位置・サイズ・初期角度を個別指定し、CSS keyframesで同じ速度の右回転にする
- 右上の星だけ透明ボタンを重ね、PCのfine pointer環境ではクリック時に `star.png` を小さなカーソル用data URLへ変換してページ全体に適用し、コンポーネントのアンマウント時に解除する
- 羽クリック時は現在の目線Yを保持したままXだけ `0` に固定し、ドラッグ中は通常の `EYE_FOLLOW_RANGE` と同じY制御で目を動かす
- 羽ドラッグ終了処理は `pointerup` と `lostpointercapture` の二重実行で反発状態を消さないように、ドラッグ中のみ実行する
- 羽の反発中は目の追従アニメーションを行わず、離した時点の目位置を保持する
- 羽を離してから目線を戻すまでは通常のポインター追従とキャンバス外リセットをロックし、`WIND_RESUME_DELAY_MS` が目線保持時間として効くようにする
- 羽を離した後の目線リセットは `WIND_RESUME_DELAY_MS` で間隔を調整し、目の `transform` には transition を付けない
- `eye.png` はフレーム中央からポインター位置への差分をもとに移動し、移動範囲は `MaidScene.tsx` の `EYE_FOLLOW_RANGE` で元画像px相当として調整する。キャンバス外では一定時間保持後、ビューポート中心がキャンバスより上なら上、下なら下を見るように遷移させ、下方向だけ `EYE_OUTSIDE_FOLLOW_RANGE.bottom` で小さく抑える

### 変更予定のファイルと理由

- `data/portfolio.ts`: 作品データとレンダラー ID を追加するため
- `components/portfolio/PortfolioHtmlComponents.tsx`: 新しい HTMLアートレンダラーを登録するため
- `components/portfolio/MaidScene.tsx`: 作品本体を実装するため
- `app/globals.css`: `maid` 用レイアウトと重ね順のスタイルを追加するため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

---

## 追加対応: 募金ページの仮設置

### 対応する仕様

- ユーザー依頼: `public/bokin/header.png` を使って `bokin` ページを作成する
- ユーザー依頼: ページ上部に `header.png` を設定し、指定文言と「50円から支援する」ボタンを表示する
- ユーザー依頼: Menu の下に `public/bokin/header.png` を使った案内バナーを配置し、募金ページへ遷移させる
- ユーザー依頼: PC版の案内バナーは Message の上に配置する
- ユーザー依頼: `/bokin` ページでは案内バナーを表示しない
- ユーザー依頼: Stripe連携テスト用にCheckout作成APIを追加し、決済後は専用テスト画面へ移動する
- ユーザー依頼: 専用画面は決済後以外ではアクセスできないようにする
- ユーザー依頼: Stripeから戻る操作で404にならないようにし、支援額は50円以上を1円単位で任意入力できるようにする
- ユーザー依頼: 募金案内に「支援金の10%は熊本震災の募金に使用する」旨と対象期間、外部寄付URLを追加する
- ユーザー依頼: 支援金額に「+100」「+1,000」「+10,000」の丸枠ボタンを追加し、手入力欄も残す
- ユーザー依頼: 支援するボタン押下後にモーダルで任意の表示名入力欄を出し、未入力時は匿名希望として扱う旨を記載する
- ユーザー依頼: 支援額に応じて名前付きの支援メッセージをMessage欄へ表示し、50〜499円は青、500〜2999円は黄色、3000〜9999円は赤、10000円以上は虹色にする
- ユーザー依頼: `public/bokin/tensi.png` と `face1〜5.png` を募金ページ右下に重ねて配置し、支援額に応じて表情を切り替える

### 実装方針

- 新規ページ `app/bokin/page.tsx` を既存の `SiteFrame` と `RetroPanel` で作成する
- `header.png` は 4:1 画像として、ページ本文上部とサイドバー案内バナーで共用する
- サイドバー案内は既存ナビ項目には追加せず、PCでは Message 直上、スマホでは What's New 直上の独立したリンクバナーにする
- `POST /api/bokin/checkout` でStripe Checkout Sessionを作成し、成功時は `/bokin/thanks?session_id={CHECKOUT_SESSION_ID}` へ戻す
- `/bokin/thanks` は `session_id` からStripe Sessionを取得し、募金用メタデータ、`paid`、`complete` を満たさない場合は `/bokin` へ戻す
- Checkoutの戻り先URLはリクエスト元のhost/protocolを優先し、ローカルテスト中に本番URLへ戻らないようにする
- 支援額は `type="number"` の入力欄で50円以上・1円単位とし、API側でも同条件を検証する
- 金額入力フォームはクライアントコンポーネント化し、加算ボタンで現在値へ指定額を加えられるようにする
- 表示名は支援ボタン押下後のモーダルで任意入力、最大20文字、未入力時は `匿名希望` としてStripe metadataへ保存する
- `REDIS_KEY_PREFIX=dev` の場合はアクセスカウンターとキリ番キーにも `dev:` を付け、本番の `site:counter:*` へ書き込まない
- 決済後ページでpaid/complete確認後、セッションIDごとに一度だけRedis listへ支援メッセージを保存する
- Messageパネルは `/api/messages` からRedis上の支援メッセージを取得し、既存の静的メッセージと時刻順に統合して表示する
- 募金ページのキャラクターは画像レイヤーを同サイズで重ね、全レイヤー読み込み完了まで非表示にして、`tensi.png` 単体表示を防ぐ
- キャラクター全体のサイズと右下位置はCSS変数で調整可能にし、顔レイヤーは本体と同一サイズ・同一位置で固定する

### 変更予定のファイルと理由

- `app/bokin/page.tsx`: 募金ページを追加するため
- `components/ui/BokinSupportForm.tsx`: 支援金額の加算ボタンと手入力欄を管理するため
- `public/bokin/tensi.png`, `public/bokin/face1.png`〜`face5.png`: 募金ページキャラクター表示に使用するため
- `app/bokin/thanks/page.tsx`: 決済後専用のテスト完了画面を追加するため
- `app/api/bokin/checkout/route.ts`: Stripe Checkout Sessionを作成するため
- `app/api/messages/route.ts`: MessageパネルへRedis上の支援メッセージを返すため
- `components/layout/Sidebar.tsx`: Menu 下に募金ページへの案内バナーを配置するため
- `components/ui/MessagePanel.tsx`: 支援メッセージを動的取得して色分け表示するため
- `app/globals.css`: 募金ページ画像とサイドバー案内バナーの表示を整えるため
- `lib/counter.ts`: 開発用Redis prefixで本番カウンターへの書き込みを避けるため
- `lib/redis.ts`: Redis接続とprefix付きキー生成を共通化するため
- `lib/bokinMessages.ts`: 支援メッセージの保存、取得、色分類を管理するため
- `README.md`: `REDIS_KEY_PREFIX` のローカル運用を説明するため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

---

## 追加対応: アクスタプレビュー処理

### 対応する仕様

- ユーザー依頼: アクキーシミュレーターへ「アクキー | アクスタ」トグルを追加する
- ユーザー依頼: アクスタでは上部の穴パーツを追加しない
- ユーザー依頼: アクスタの下側処理は、底面エリアではなく最下点から近い高さの左右点へ水平線と縦線で接続する
- ユーザー依頼: SVG作成はまだ実装しない

### 実装方針

- 既存のPNG解析、マスク拡張、プレビュー描画処理を再利用する
- 商品種別を `keychain` / `stand` として追加し、プレビューキャッシュは種別と形状モード単位で保持する
- アクキーは既存の「穴あり」「穴なし」を維持する
- アクスタは「シンプル」「安定」を既存の穴モード切替と同じ位置に表示する
- 下側処理は最下点の高さを基準に、近い高さと判断する許容差をコード内定数で変更できるようにする
- 近い高さの点はx距離に関係なくyだけで判定し、同方向に複数候補がある場合は一番遠いxを採用する
- 近い高さの点が左、右、または両方にある場合、それぞれ最下点と同じyの水平線を対象xまで伸ばし、そこから縦線で上方向へ接続する
- SVG書き出しはアクキー時のみ表示する

### 変更予定のファイルと理由

- `components/works/AcrylicKeychainTool.tsx`: 商品種別トグル、アクスタ用マスク生成、状態分岐を追加するため
- `app/globals.css`: 商品種別トグルのスタイルを追加するため

### 影響範囲

- アクキーシミュレーターのプレビュー生成、表示切替、SVG書き出しボタン表示
- PNG選択前後の操作UIとステータス表示
- モバイル表示時のトグル配置

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- アクキー/アクスタ、穴あり/穴なし、シンプル/安定の切替とプレビュー再生成を手動確認

### 懸念点・制約・未確定事項

- アクスタの下側アウトライン生成はプレビュー用の近似実装とし、SVG作成処理にはまだ反映しない

---

## 追加対応: アクリルプレビュー変換API分離

### 対応する仕様

- ユーザー依頼: アクキー/アクスタともに表示用レイヤー画像生成までAPI側で行い、回転や見た目の重ね合わせだけHTML側で行う
- ユーザー依頼: 既存のSVG export APIとは別の場所に分けて管理する

### 実装方針

- 新規API Route `/api/acrylic/preview` を追加する
- API側でPNG data URLを解析し、最大サイズ制限、透明領域の切り抜き、マスク生成、穴/アクスタ下側接続、アクリル/エッジ/背面/イラストの表示用PNG生成を行う
- フロント側の `buildPreview` はPNGをdata URL化してAPIへ送信し、返却されたレイヤーを既存の回転プレビューに渡す
- SVG export API `/api/acrylic/export` は既存どおり維持し、プレビューAPIとは分離する
- フロント側に残る処理はファイル選択、API呼び出し、画像レイヤーの拡大縮小描画、回転UI、SVG書き出し呼び出しに限定する

### 変更予定のファイルと理由

- `app/api/acrylic/preview/route.ts`: 表示用レイヤー生成APIを追加するため
- `components/works/AcrylicKeychainTool.tsx`: クライアント側変換処理をAPI呼び出しへ置き換えるため
- `plan.md`: 作業方針を記録するため

### 影響範囲

- アクキー/アクスタのPNG選択後プレビュー生成
- 穴あり/穴なし、シンプル/安定の切替時の再生成
- SVG書き出し時に使う `originalArtworkSrc` の生成元

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- ローカルサーバーで `/api/acrylic/preview` と対象ページの応答確認

### 懸念点・制約・未確定事項

- サーバー側では追加依存を入れず、PNGの基本形式をNode標準機能で処理する
- ブラウザCanvasの合成/ぼかしと完全同一ではなく、表示用レイヤーはサーバー側の近似生成になる

---

## 追加対応: アクスタ固定台座プレビュー

### 対応する仕様

- ユーザー依頼: アクスタ下側に横長楕円の台座を追加する
- ユーザー依頼: 台座は白い上アウトラインとグレーの下アウトラインをy軸にずらし、横から見た高さのある立体物のように見せる
- ユーザー依頼: 台座内部は塗らず透明にする
- ユーザー依頼: 台座はアクスタ本体と違い回転させず固定表示する
- ユーザー依頼: 楕円の横幅はイラスト横幅と同じにし、あとで%で手動調整できるようにする

### 実装方針

- プレビューAPIではアクスタ時の台座位置・サイズ情報を返し、台座の見た目はHTML/CSSの疑似3Dレイヤーで描く
- ユーザー追加依頼により、台座はアクスタ本体のY軸回転には追従させず、床平面に設置された正円の投影として常に同じ形状を保つ
- 台座幅は `BASE_STAND_BASE_WIDTH_RATIO_PERCENT` でイラスト横幅比として調整可能にする
- アクスタ時は台座表示分の下余白をAPI出力キャンバスに追加し、イラスト本体と台座が同じ座標系に収まるようにする
- 台座の厚み中央がアクスタの透明アウトライン底面に接するよう、台座の高さ方向の配置基準を調整する
- APIから透明アウトライン最下部の接地点 `contactY` を返し、CSS台座上面の中心Yをその接地点に直接合わせる
- フロント側では描画済みアクリルレイヤーのアルファ最下端も測定し、CSS台座上面の中心Yを実表示上のアウトライン最下部に合わせる
- 台座は正円の中心Yがアクスタ底面に合うようにし、不要なグレー塗り面は作らず、下面グレー線と側面ハイライト線だけを描く
- 台座の縦幅は `BASE_STAND_BASE_HEIGHT_RATIO_PERCENT` でイラスト横幅比として調整可能にする
- API側の乗算はイラストレイヤーにのみ適用し、透明・白枠・グレー枠・台座レイヤーには適用しない
- API側の `acrylicSrc` / `edgeSrc` は元HTML処理と同じく、外周透明リング、ずらした白線、ずらしたグレー線の責務で分ける
- フロント側の台座は `acrylic-preview-object` の外側に置き、アクスタ本体の回転で円形状が変わらない床面レイヤーとして扱う
- 台座は上面・側面・下面の楕円レイヤーで構成し、中心Yを透明アウトライン込みの本体最下部へ合わせる
- 台座のグレー領域は左右の縦線間の矩形ではなく、上面下カーブと下面下カーブに挟まれた下側U字パスとして描く
- 台座の厚みは `BASE_STAND_BASE_DEPTH_OFFSET_RATIO` と `STAND_BASE_SVG_THICKNESS_Y` で調整可能にし、下面楕円は上面楕円を同じ形のままY方向へ平行移動して描く
- 台座左右の白線はカーブではなく、上面端と下面端を結ぶ直線として描く
- SVG表示高さは上面楕円の縦幅 `STAND_BASE_SVG_TOP_HEIGHT` だけから逆算し、U字厚み変更で楕円全体の角度や比率が変わらないようにする
- 台座の楕円パスは手書きベジェではなく、正円点列を `STAND_BASE_SVG_TILT_DEGREES` と `STAND_BASE_SVG_PERSPECTIVE` で3D投影して生成する
- 生成点数は `STAND_BASE_SVG_SAMPLE_COUNT` で調整可能にし、重くなりすぎないよう低解像度の点列で固定パス化する
- 台座横面のハイライトは `STAND_BASE_SIDE_HIGHLIGHT_X` / `STAND_BASE_SIDE_HIGHLIGHT_WIDTH` で範囲調整できる縦帯グラデーションとして描く
- 比較用として、既存台座処理は残したまま `acrylic-preview-object` 内にイラスト平面へ垂直な正円台座を追加し、本体と同じY軸回転を受けるようにする
- 比較中は `SHOW_STAND_BASE_SVG = false` で元の台座SVGを非表示にし、試作用正円だけを表示する
- 試作用正円は `rotateX(90deg)` でイラスト面に対して垂直に立てる
- 試作用正円は上側を白枠、奥側を `--stand-circle-depth` 分だけずらしたグレー枠として厚みを出す
- 試作用正円の側面は2D SVGではなく、円周に短い3Dパネルを並べた低ポリゴンの短い円柱として作り、上面白ラインと下面グレーラインの間の側面だけを半透明グレーで塗る
- 試作用正円の上側白枠は太めの白単色にし、影やグレーラインは使わない
- 試作用正円の正面側太枠は固定の半円ではなく、`rotation.y` に合わせて白い太枠マスクを回し、どの角度でも画面手前側だけが太く見えるようにする
- 試作用正円の厚みはアクスタ本体の白面 `translateZ(6px)` とグレー線 `translateZ(-4px)` の差と同じ `STAND_CIRCLE_DEPTH_PX = 10` に合わせる
- 試作用正円の奥側ラインと側面影は本体画像の後ろ、手前側ラインだけ本体画像の前に分離し、イラストを奥側の線や影が貫通して見えないようにする
- 試作用正円は読み込み直後から見えるよう、画像data URL生成完了条件から独立してマウントし、本体画像レイヤーより前面の `z-index: 5` で表示する
- 試作用正円の位置CSS変数はAPIの `standBaseFrame` から先に設定し、canvas実測値が取れたあと必要に応じて更新する
- 初回正面時だけ台座が消える症状は、角度変更後に表示され続ける挙動からCSS 3Dの初回合成/カリング問題として扱い、台座レイヤーに `will-change` と `translate3d(0, 0, 0)` を付与して初回から合成対象にする
- 映像確認後、初回だけ本体表示より台座style設定が遅れる可能性を潰すため、`preview.standBaseFrame` から台座CSS変数をrender中に同期計算する
- 台座は床と平行な姿勢を守るため、イラスト面に対する `rotateX(90deg)` を変更しない
- 初期表示の俯瞰は台座単体を傾けて作らず、本体と台座を含む共通3Dシーンに `rotateX(-8deg)` のカメラピッチ相当を適用する
- 本体と台座の初期Y回転は従来どおり `0deg` とし、水平回転だけを `rotation.y` へ同期する
- シンプルタイプのアクスタには、イラスト中心から接地面左右端までの短い方を基準にした左右対称のツメ位置を作る
- ツメ位置は接地面端から `BASE_STAND_CLAW_EDGE_GAP` 分だけ内側へ寄せ、接地面を飛び出さないようにする
- ツメは接地面Yから3D台座の側面帯 `standBaseDepthOffset` と同じ長さだけ下へ伸ばし、指定幅・指定丸角のタブ形状として透明アウトラインへ合成する
- 台座位置はツメ先ではなく、ツメ追加前の接地面を基準にしたまま固定し、ツメが台座内へ食い込む見た目にする
- ツメは1pxのU字線を太らせる方式ではなく、上は接続用の直線、左右はまっすぐ下がり、下端だけ小さく丸めたタブ形状で作る
- 接地面ラインのY位置は生マスクの接地Yではなく、透明アウトライン膨張後の底面ラインに合わせて `clearRadius` 分だけ下へ補正する
- ツメ本体は台座側面帯と同じ `rgba(116,122,138,0.16)` 相当の半透明グレーを、グレーアウトラインと同じZ軸の `edgeSrc` へ直接合成する
- ツメ本体のグレー塗りは矩形範囲ではなく、ツメあり `clearMask` とツメなし `clearMaskWithoutClaws` の差分から作った最終アウトライン差分マスクに沿って行う
- ツメグレーは `backSrc` へ敷くのではなく、表裏共通で表示されるグレーアウトラインレイヤーに置く
- ツメの最終幅・角丸はキャラ余白に引っ張られないよう、アクスタ本体の外周余白マスクとは分けて各レイヤーへ合成する
- 平面プレビューではAPIが返す実際のアウトライン・アクリルレイヤーを主表示しつつ、再生成前のスライダー値に追従するツメ幅ガイドを重ねる

### 変更予定のファイルと理由

- `app/api/acrylic/preview/route.ts`: 台座レイヤー生成とアクスタ用キャンバスサイズ調整を追加するため
- `components/works/AcrylicKeychainTool.tsx`: 固定台座レイヤーを描画・表示するため
- `app/globals.css`: 固定台座レイヤーの重なり順を設定するため
- `plan.md`: 作業方針を記録するため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- `/api/acrylic/preview` へアクキー/アクスタをPOSTし、アクスタだけ `standBaseFrame` が返ることを確認

### 追加確認: 3D台座形状の回転

- ユーザー依頼: デモの「台座・ツメ変更」で円形・星型・六角形を切り替え、3D台座の回転を確認できるようにする
- 星型・六角形は上下面だけの2D表示にせず、辺ごとの側面を持つ3Dプリズムとして描画する
- 台座形状はプレビュー専用状態とし、現行仕様が円形を前提とするプレビューAPIと注文用SVGの出力形状は変更しない
- 平面調整プレビューにも選択中の台座シルエットを反映する
- 円形、星型、六角形の初期表示と水平回転をChromeで手動確認する
- 星型は外側・内側の各角を二次曲線の複数点で近似し、上下面と側面の両方を柔らかい輪郭にする
- 六角形は頂点ではなく水平な一辺がアクスタ正面に来るよう、初期頂点角を `-60deg` にする

---

## 追加対応: アクスタ安定底面

### 対応する仕様

- ユーザー依頼: アクキーシミュレーターのアクスタに「安定」を追加する
- ユーザー依頼: 台座の上側位置を基準に、イラスト横幅の60%位置から斜めに三角になるよう一定距離進み、その後まっすぐ伸ばす底面エリアを追加する
- ユーザー依頼: 底面エリア形成時に途中でイラストアウトラインへ当たった場合は、片側はそこで終わりつなげる
- ユーザー依頼: 底面形成後は通常のツメ生成と同じ処理にする
- ユーザー追加依頼: 底面エリアの開始位置はイラスト底面と同じ高さにし、イラスト底面、底面エリア、台座上部が同じ高さに見えるようにする
- ユーザー追加依頼: 底面エリアの直線部分は横方向ではなく上方向へ伸ばす

### 実装方針

- 既存の `stable` 形状モードをUIに表示し、プレビューAPIへ送信できるようにする
- API側の `stable` では、左右合計でイラスト幅60%になる開始点をイラスト底面Yに置き、中心へ向かう内側上方向の斜線と上方向の直線で底面エリアを作る
- 底面エリアの外周は、斜線到達点を頂点として含め、斜め線の後にそのまま内側へ直線接続されないようにする
- 斜線後の縦線は固定距離ではなくイラスト上端Yまで真上に伸ばし、途中で元イラストに接触した場合だけそこで止める
- イラスト上端Yまで接触しなかった場合のみ、その高さで中心方向へ水平に曲げる
- 安定底面追加後も接地Yはイラスト底面のまま維持し、台座位置が下へずれないようにする
- 斜め距離と開始幅比率はAPI内定数として調整可能にする
- 各辺のトレース中に元イラストマスクへ接触した場合、その側の終点として採用し、反対側とは底辺でつなぐ
- 底面エリアを追加した後は、シンプルと同じツメ生成を実行する

### 変更予定のファイルと理由

- `app/api/acrylic/preview/route.ts`: 安定底面マスク生成とツメ生成分岐を追加するため
- `components/works/AcrylicKeychainTool.tsx`: アクスタの「安定」切替ボタンを追加するため
- `plan.md`: 作業方針を記録するため

### 影響範囲

- アクスタのシンプル/安定プレビュー生成
- アクスタ切替時のプレビューキャッシュと再生成
- アクスタ台座位置とツメ表示

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

### 懸念点・制約・未確定事項

- 安定底面はプレビューAPIのPNGレイヤー生成に対する実装で、SVG書き出しは既存どおりアクキーのみ対象とする

---

## 追加対応: アクリルプレビュー生成高速化

### 対応する仕様

- ユーザー依頼: アクキーデモページ及びシミュレーターで、プレビュー生成が遅い問題を改善する
- ユーザー依頼: 特にデモページで余白を大きくしたときの遅さを改善する
- ユーザー依頼: 最初の生成はSVG生成処理に合わせているため、隙間埋め処理の結果は変えない
- ユーザー依頼: シミュレーターの固定値では変更前と同じ結果になることを既存比較機能で確認する

### 実装方針

- `/api/acrylic/preview` のマスク膨張処理は、既存と同じ円形半径判定を維持したまま高速な実装へ置き換える
- `fillNarrowTransparentGaps` の前後関係や閾値は維持し、SVG整合に影響する初期形状確定ロジックは変えない
- まずはプレビューAPIの計算量削減に絞り、フロント側の追加最適化は別作業として扱う
- 既存の `npm run acrylic:compare` を使い、固定値生成で baseline と一致することを確認する

### 変更予定のファイルと理由

- `app/api/acrylic/preview/route.ts`: 同一結果を保ったままマスク膨張処理を高速化するため
- `plan.md`: 今回の制約と検証方針を記録するため

### 影響範囲

- アクキー/アクスタのプレビューAPI生成時間
- デモページと通常シミュレーターの再生成待ち時間
- 回帰比較で保存している preview JSON と各レイヤーPNG

### 検証方法

- `npm run acrylic:compare`
- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`

### 懸念点・制約・未確定事項

- プレビューAPIとSVG export APIで隙間埋めの意味的整合は維持する必要がある
- 既存比較スクリプトはローカルサーバー起動が前提のため、検証時は開発サーバーを別セッションで動かす

---

## 追加対応: Hanabi 花火モード

### 対応する仕様

- ユーザー依頼: `random_canvas_fireworks_v6_light.html` を参考に、Hanabi作品の背景に花火を表示する
- ユーザー依頼: 下側にテスト用ボタンを置き、通常モードと花火モードを切り替える
- ユーザー依頼: 花火モードでは1発ずつ花火を打ち上げる
- ユーザー依頼: 花火が出ている間だけ `hair-highlight-2.png`、`apple-highlight.png`、`hand-highlight.png`、`highlight-2.png` を重ねる
- ユーザー依頼: 追加ハイライトは即時切替ではなくゆっくりフェードする

### 実装方針

- `HanabiScene` 内に花火用canvasを追加し、星空canvasより前、baseレイヤーより後ろに配置する
- 通常モードでは現状の表示と音声ボタンだけを維持し、花火描画と追加ハイライトは出さない
- 花火モード中はcanvas内でロケット、爆発、粒子を1発分だけ管理し、終了後に次の1発を打ち上げる
- 追加ハイライトは専用レイヤー配列で管理し、CSSのopacity transitionでフェード表示する

### 変更予定のファイルと理由

- `components/portfolio/HanabiScene.tsx`: モード切替、花火canvas、花火状態、追加ハイライトレイヤーを実装するため
- `app/globals.css`: 花火canvas、追加ハイライトのフェード、テスト用モードボタンの見た目を追加するため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

---

## 追加対応: デモページのSVG/PNGサンプル出力

### 対応する仕様

- ユーザー依頼: デモページで任意PNGを読み込んだ場合は「SVG生成」をグレーアウトし、別に「PNGサンプル」ボタンを追加する
- ユーザー依頼: 任意PNGでは現在の確認用SVGをPNG化したサンプルを出力する
- ユーザー依頼: 任意PNG選択時は「サンプル以外のファイルはsvg確認はできません」と表示する
- ユーザー依頼: 登録サンプルのSVG生成では、確認用SVGと本番用ファイル一式をZIPでダウンロードできるようにする

### 実装方針

- 登録サンプル選択と任意ファイル選択をフロントで区別し、ファイル選択・ドロップ時はSVG生成を無効化してPNGサンプル出力を表示する
- エクスポートAPIへデモ出力種別を渡し、登録サンプルでは確認用SVGと従来の本番用ファイルを同じZIPに格納する
- 任意ファイルでは確認用SVGを `sharp` で同寸法のPNGへ変換し、PNG単体を返す
- 本番用ファイルは従来通り、アクキーは元PNG＋カットパスSVG、アクスタは元PNG＋本体カットパスSVG＋台座カットパスSVGとする

### 変更予定のファイルと理由

- `components/works/AcrylicKeychainTool.tsx`: 選択元状態、ボタン表示、注記、ダウンロード種別を切り替えるため
- `app/api/acrylic/export/route.ts`: 確認用PNG変換とデモ用ZIP組み立てを追加するため
- `app/globals.css`: PNGサンプルボタンと注記の表示を追加するため
- `plan.md`: 複数ファイルとAPIにまたがる対応方針を記録するため

### 影響範囲

- デモページの書き出しUIと `/api/acrylic/export` のデモ用出力
- 通常シミュレーターの従来のZIP出力は維持する

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`
- デモ用APIのPNGがPNGシグネチャを持つこと、ZIPに確認用SVGと対象製品の本番用ファイル一式が入ることを確認する

---

## 追加対応: アクキー WebGL の反射・縁の見直し

### 対応する仕様

- ユーザー依頼: 既存の反射角度制限を維持し、裏面側では白くせず透過表示にする
- ユーザー依頼: 表面白縁を細くし、裏面グレー縁は側面からはみ出さず視認できる太さにする
- ユーザー依頼: 縁をぼかさず、側面外へのにじみをなくす

### 実装方針

- 既存の側面角度閾値を変更せず、正面向き量を乗算して反射を背面へ回り込む前に消す
- PNG生成時の白縁外向きオフセットを廃止し、WebGLテクスチャの補間を最近傍に固定する
- 背面グレー縁は側面マスク内だけに限定して内側へ広げ、実際のアクリル外周を超えないようにする

### 追加の原因修正

- 白い `backSrc` はイラストと同形状の印刷下地として実物の背面に残す。背面で抑制する対象は、下地とは別レイヤーである前面反射だけとする。
- 前面アクリルPNGをscreen合成で二重描画していたため、白縁が過剰に明るく太くなっていた。この追加合成を廃止し、白縁マスク帯を本来の1px相当まで縮める。
- WebGLの板はデフォルトで両面描画されるため、正面限定のイラスト・白縁まで背面から見えていた。正面向き量を乗算し、背面はグレー縁・側面だけを残して透過させる。
- 回転方向を問わず明るくなっていた直接原因は、厚み表現としてアクリル全形状の半透明PNGを6枚重ねていたことだった。この方式を廃止し、側面マスクのアルファ輪郭から前後面を接続する側壁メッシュを生成する。反射は従来の角度閾値式をそのまま使用する。
- さらに正面向き量の `cos(角度)` をイラスト自体の不透明度へ掛けていたため、左右どちらでも傾けると下層の白印刷面が透けていた。イラストと前面アクリルは正面半球で100%を維持し、90度を越えた時だけ非表示へ切り替える。
- 背面の白印刷面にも、裏面を基準とした見かけの左右方向でイラスト面と同じ処理を適用する。右向きは最大14%暗化し、左向きは既存閾値0.78を超えてから最大18%明化する。正面用と背面用の値を分離し、反対側の面へ処理を漏らさない。
- 真横付近では奥行きの異なる前後面PNGがアンチエイリアスされた縦線として残ることがあるが、前後面を透明化するとイラストまで消えてしまうため、前後面のアルファは角度で下げない。
- 実側面メッシュにもピクセル輪郭ごとの継ぎ目が横縞として現れるため、側面メッシュだけを描画対象から外して完全透明にする。前面・背面のイラスト、白下地、両面の枠は維持する。
- 側面は中間PNGを重ねず、シルエット外周を前後面へ接続する単一の側壁メッシュとして描く。グレーで塗らず、ごく弱い白い反射だけを重ねて背景が透ける透明アクリルとして表現し、前後面の枠やイラストを変更しない。
- 前後面まで透明化すると横向きでイラスト自体が消えるため、透明化対象は側面メッシュだけに限定する。前面・背面のイラスト、白下地、両面の枠は角度にかかわらず描画を維持する。
- 回転時の白反射は、前面全体の薄い反射とイラスト範囲の追加反射を別レイヤーに分ける。前者は前面に維持し、後者だけをイラストが印刷される背面の内側へ配置する。

### 変更予定のファイルと理由

- `components/works/AcrylicKeychainTool.tsx`: 反射を正面側だけに制限するため
- `components/works/AcrylicWebglPreview.tsx`: 非ぼかし描画と側面に収まる背面グレー縁を描くため
- `app/api/acrylic/preview/route.ts`: 前面白縁の外向きオフセットを除去するため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`
- Chrome/Safariで、正面・反射開始角度・左右側面・背面を確認する

---

## 追加対応: デモのカラーアクリル・ホログラムプレビュー

### 対応する仕様

- ユーザー依頼: デモページに加工としてカラーアクリルとホログラムを追加する
- カラーアクリルでは色パレットを出し、半透明色の板と前面印刷・背面白版を表示する
- ホログラムでは回転角度に応じた虹色の反射を表示する
- 加工はプレビュー専用とし、SVG/PNG書き出しは変更しない

### 実装方針

- 加工状態はデモコンポーネント内だけで管理し、既存のプレビュー生成APIや書き出しデータへ送らない
- WebGLの前面アクリル層でカラーと手続き的なホログラム反射を描く
- カラー時は、背景画像をアクリルの回転UVへ貼らず、回転後のフラグメントのスクリーン座標から固定背景を参照する。CSS背景の `cover / center` と同じ配置をuniformで渡し、背景または白版へアクリル色をWebGL内で乗算することで、濃い色を維持しながら背景だけは回転させない
- カラー時も白版・色板・前面イラストを単一のWebGLキャンバス内で順番に合成し、CSS `mix-blend-mode` へ依存しない。前面・側面・背面を同じレンダラーで描画し、上層のイラスト色は変えない
- 背景テクスチャの読み込み・GPU転送はカラー時だけ行う。通常・ホログラムの既存描画経路には背景サンプリングの追加負荷を与えない
- カラー時は表側に明るい同系色の縁、裏側に側面と同じ暗い高彩度色の縁を描画する。通常・ホログラムの前後面の縁は変更しない
- カラー時の側面は、選択色の彩度を高めて明度を下げ、前面より暗い高彩度色で表示する

### 変更予定のファイルと理由

- `components/works/AcrylicKeychainTool.tsx`: デモ限定の設定モーダル内に加工選択・色パレットと描画プロパティを追加するため
- `components/works/AcrylicWebglPreview.tsx`: カラー層、ホログラム反射、前面印刷レイヤーを描くため
- `app/api/acrylic/preview/route.ts`: カラー板のWebGLシルエット判定に使うアクリル全形状を不透明マスクとして返すため
- `app/globals.css`: 加工選択UIとカラーパレットを表示するため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`
- デモで通常・各カラー・ホログラムを選択し、回転中の前後面と反射を確認する
- カラーアクリルの内外で背景画像の位置が連続し、回転しても板越しの背景が追従して動かないことを確認する
- カラー時もWebGLキャンバスとレンダラーが1つだけ生成され、通常・ホログラムの表示が変わらないことを確認する
- カラーの正面に明るい外周縁、背面に側面と同色の暗い高彩度縁が表示されることを確認する
- カラーの側面が前面より暗く、高彩度の同系色で表示されることを確認する

---

## 追加対応: カラーアクリルの表裏枠と透明度設定

### 対応する仕様

- ユーザー依頼: カラーアクリルの表側は左向きの縁だけを、設定色同士の `color-dodge` 合成色で表示する
- ユーザー依頼: 側面と裏側の縁を、設定色同士の `color-burn` 合成色で表示する
- ユーザー依頼: カラーアクリル設定に「透明｜不透明」を追加し、不透明では背景を透かさない

### 実装方針

- カラー加工の表面枠と裏面枠を専用の WebGL サーフェスとして復活させ、既存PNGのアルファ形状を再利用する
- 表面縁は外形マスクの水平差分から左向きの輪郭だけを抽出し、設定色を同色で `color-dodge` した色を置く。右向きの輪郭はアルファを0にする
- 側面と裏面縁は、設定色を同色で `color-burn` した同一のRGBを使う
- 透明設定では従来どおり固定背景とアクリル色を乗算し、不透明設定では背景テクスチャを参照せず設定色で板面を塗る
- 設定はデモ内のカラーアクリル選択時だけ表示し、初期値は従来表示を保つ「透明」とする

### 変更予定のファイルと理由

- `components/works/AcrylicKeychainTool.tsx`: 透明度状態と「透明｜不透明」設定UIを追加し、プレビューへ渡すため
- `components/works/AcrylicWebglPreview.tsx`: 透過・不透過の板面分岐と、色付きの表裏枠を描画するため
- `app/globals.css`: カラー設定内の透明度切替を既存UIと一致させるため

### 影響範囲

- デモページで加工を「カラーアクリル」にしたときの WebGL プレビューと設定UIのみ
- 通常・ホログラム、生成API、SVG/PNG書き出しは変更しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`
- 正面で左向きの縁だけに `color-dodge` 色が表示され、右向きの縁が非表示になることを確認する
- 側面と背面縁が、設定色同士の `color-burn` で作った同色になることを確認する
- 「透明」で板越しの背景が見え、「不透明」で板内の背景が完全に隠れることを確認する

### 追加調整: 外周縁と側面色

- ユーザー追加依頼: カラーアクリルの表側縁だけをアクリル外周ギリギリまで広げる
- ユーザー追加依頼: 側面と裏面縁は設定色同士の `color-burn`、表側は左向きの縁だけを設定色同士の `color-dodge` にする
- 表側縁は細い白縁テクスチャではなく、アクリル外形に達する既存の外周帯テクスチャのアルファを使う。外形マスク内でアルファを広げ、外側まで発光色を届かせる
- 側面・裏面縁は設定色を同色で `color-burn` し、透明度設定にかかわらず両方に同一のRGBを使う
- 裏面縁は元のグレー縁PNGの半透明アルファを合成強度に使わず、縁マスク内を不透明の `color-burn` 色で描画する。裏面板の色が透けて側面より明るく見えることを防ぐ
- 裏面の大きい外周帯は使わず、既存の細い白縁マスクの形状だけを使う。ピクセル拡張も行わない
- 裏面板自体は前面と同じ板色を維持し、`color-burn` を側面と裏面縁だけに限定する
- 通常・ホログラムの縁・側面描画は変更しない
- 正面で左向きの縁だけが外周に達し、右向きの縁は見えないこと、側面と裏面縁が同じ `color-burn` 色で表示されることを確認する
- 裏面縁の内側から明るい裏面板が透けず、側面と同じ明るさで表示されることを確認する
- 裏面で大きい外周帯が消え、拡張していない細い縁だけが表示されることを確認する
- 裏面板全体の明るさが前面と一致し、縁だけが側面と同じ `color-burn` 色になることを確認する

### 追加調整: 裏面縁の完全削除

- ユーザー追加依頼: カラーアクリルの裏面は、太細にかかわらず縁を一切表示しない
- カラー加工時は裏面縁レイヤー自体を描画対象から外す。通常・ホログラムの裏面縁とカラー側面は変更しない
- 正面の左縁と側面を維持したまま、裏面に縁が一切表示されないことを確認する

---

## 追加対応: ホログラムの三角形片パターン

### 対応する仕様

- ユーザー依頼: デモページのホログラムを、隙間のあるランダムな三角形片で表現する
- ユーザー依頼: 三角形片だけを回転角度に合わせて既存の虹色で光らせる
- ユーザー追加依頼: 同じホログラム図形を裏面にも表示する

### 実装方針

- 前面アクリルのフラグメントシェーダー内で、UV座標から決定的なランダム値を作る
- セルごとに表示有無、大きさ、縦横比、向き、頂点位置を変えた三角形マスクを生成する
- 三角形の位置は素材UVに固定し、既存の回転値は虹色と輝度の変化だけに使う
- 三角形ごとに異なる反射位相と角度変化速度を持たせ、回転に応じて個別に濃淡が変わるようにする。反射が弱い角度でも完全には消さず薄く残す
- 虹色の空間周期を大きくし、アクリル全体をまたぐ滑らかなグラデーションにする
- 表裏それぞれの面がカメラ側を向いたときだけホログラム片を有効にし、反対面の反射が透けて重ならないようにする
- 裏面の虹色は白版より暗く見えないよう、最低輝度の高いパール調に補正し、通常の背面用暗化も適用しない
- 側面にはホログラム片を描画しない

### 変更予定のファイルと理由

- `components/works/AcrylicWebglPreview.tsx`: ランダム三角形マスクとマスク内の虹色反射を描画するため

### 影響範囲

- デモページで加工を「ホログラム」にしたときのWebGLプレビューのみ
- 通常・カラーアクリル、生成API、SVG/PNG出力は変更しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`
- 正面で三角形片の大きさと向きがばらつき、図形間に隙間があることを確認する
- 回転中に三角形の位置が素材面へ固定され、虹色と輝度だけが変化することを確認する
- 回転角度を変えると三角形ごとに異なるタイミングで濃淡が切り替わり、弱い反射の片も薄く残ることを確認する
- 虹色が細かく反復せず、全体に大きく滑らかに切り替わることを確認する
- 背面側へ回転すると裏面にも三角形片が表示され、濃淡と虹色が角度に応じて変化することを確認する
- 裏面の三角形が白版より過度に暗くならず、明るいパール調で表示されることを確認する
- 表面表示中に裏面のホログラムが透けて重ならないことを確認する

---

## 追加対応: 通常シミュレーターのホログラム切替

### 対応する仕様

- ユーザー依頼: 通常シミュレーターの「穴あり｜穴なし」または「シンプル｜安定」の下に「通常｜ホログラム」を追加する
- カラーアクリルの選択は引き続きデモページ限定とする

### 実装方針

- 通常モードだけ、商品形状切替の直下に既存のトグルスタイルを再利用した加工切替を表示する
- 既存の `finish` 状態とWebGLプレビューを再利用し、生成APIや書き出しデータは変更しない
- 初期値は従来どおり「通常」とする

### 変更予定のファイルと理由

- `components/works/AcrylicKeychainTool.tsx`: 通常モードの加工切替UIを追加するため
- `app/globals.css`: 追加する行の間隔を調整するため

### 影響範囲

- `/works/acrylic-keychain-tool` の通常シミュレーターUIとWebGLプレビュー
- デモページの加工設定UI、プレビュー生成API、SVG/PNG出力は変更しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `npm run build`
- 通常シミュレーターで形状切替の下に「通常｜ホログラム」が表示されることを確認する
- アクキーとアクスタの両方でホログラムを選択できることを確認する
- 「通常」に戻すとホログラムが消えることを確認する
- デモページの既存の加工設定が変わっていないことを確認する
## 追加対応: Message一覧画面

### 対応する仕様

- ユーザー依頼: Menuから開ける Message 画面と、メッセージ・メディア・支援の表示切り替えを追加する
- ユーザー依頼: 左の Message パネルを最新10件と詳細画面への導線にする

### 実装方針

- Firestoreの通常メッセージとRedis APIの支援メッセージの取得・統合ロジックを共通hookに切り出す
- `/messages` はタブをクライアント側で切り替え、メッセージと支援は10件ずつ段階表示する
- Intersection Observer で一覧下端を検知し、過去分を追加表示する
- 画像はメッセージと紐付けた共通モーダルで拡大し、Escキーと背景クリックで閉じられるようにする

### 変更予定のファイルと理由

- `components/messages/usePublicMessages.ts`: 公開メッセージ取得と日付変換の共通化
- `components/messages/MessagesView.tsx`, `app/messages/page.tsx`: 一覧、タブ、画像拡大表示
- `components/ui/MessagePanel.tsx`: 共通取得処理の利用、最新10件化、詳細導線
- `components/layout/Sidebar.tsx`, `app/globals.css`: Menu導線と各表示のスタイル
- `SPEC.md`: 公開Message画面の正式仕様

### 影響範囲

- 全ページの左Messageパネル、Menu、新設の`/messages`
- Firestore・Redis APIからの公開メッセージ読み込み

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- タブ切り替え、追加読み込み、画像モーダル、キーボード操作、PC/モバイル幅を手動確認する

### 懸念点・制約・未確定事項

- データ元は現行どおりFirestoreとRedisを維持し、追加読み込みは取得済みデータの段階描画とする

### 追加調整: Message画面からの管理者投稿

- 端末風エリアは高さを維持し、幅390pxに固定する
- Firebaseプロファイルが `admin` の場合だけ、右下に投稿ボタンを表示する
- 既存の `saveFirebaseMessage` を再利用し、本文、最大4枚の画像、X投稿指定を保存する
- 公開日時は入力させず、送信時の `new Date()` を使用する
- 保存成功後はカスタムイベントで新規投稿を各Message表示に通知し、Firestore購読の反映を待たずに表示する

### 追加調整: X投稿文字数と一覧状態

- 本文の入力上限を300文字へ統一し、Firestore Rulesでも同じ上限を検証する
- X投稿時はURLを23文字として換算し、280文字超過を管理画面とMessage追加モーダルの両方で警告する
- 超過時はFirestoreへ「長文のため投稿しませんでした」状態を保存し、X APIを呼ばない。サーバー側も同じ判定を行い、直接APIが呼ばれても投稿しない
- メッセージ一覧の右上に、投稿済み・待機・失敗・長文未投稿の状態を表示する

---
## 追加対応: X投稿リンクの訪問分析

### 対応する仕様

- X投稿フォームでサイト内URLから識別付きURLを生成し、本文へ挿入する
- 識別付きURLから訪問したブラウザ数を投稿・リンクごとに集計する
- 管理画面に合計訪問者数と日別・月別の推移グラフを表示する
- `X_POST_DRY_RUN=true` の場合はX APIを呼ばず、投稿済みとして記録する

### 実装方針

- Firebase管理者認証済みAPIで同一サイト内URLのみを `/go/{token}` へ変換し、生成時点でFirestoreへ保存する
- X投稿処理時にメッセージIDと識別リンクを関連付ける
- HttpOnly Cookieの匿名識別子をハッシュ化し、リンク全体・日別・月別で重複を除外する
- IPアドレスやUser-Agentは保存せず、主要なBotとリンクプレビュを集計対象外にする
- 日別は直近30日、月別は直近12ヶ月をゼロ件の期間も含めて表示する
- 詳細はモーダルで表示し、日別・月別の切り替え、前後期間移動、終了日・終了月の直接指定に対応する

### 変更予定のファイルと理由

- `app/api/analytics/**`, `app/go/[token]/route.ts`, `lib/analytics/**`: リンク生成、訪問記録、指定期間の集計取得のため
- `components/admin/**`, `components/messages/QuickMessageComposer.tsx`: リンク生成UIと分析画面のため
- `lib/x/server.ts`, `app/api/x/status/route.ts`: X投稿のドライランとリンク関連付けのため
- `firestore.rules`, `.env.example`, `.env.local`, `README.md`, `SPEC.md`: データ保護と設定・仕様の同期のため

### 影響範囲

- 管理画面とMessage画面の投稿フォーム
- X自動投稿フローと文字数表示
- Firestoreの追跡リンク・匿名集計データ
- 公開URL `/go/{token}`

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 識別リンク生成、転送、同一ブラウザの重複除外、日・月集計、ドライラン表示を確認する

### 懸念点・制約

- 訪問者数はCookie単位の近似値であり、Cookie削除や別端末は別人として数えられる
- ローカルのドライランでは実際のXタイムラインへの投稿は確認しない

---

## 追加対応: Firebaseコンテンツ管理

### 対応する仕様

- コード内の既存データを維持したまま、Firebaseで追加したPortfolio・Works・Diary・Newsを公開画面へ統合する
- 管理画面から追加・編集・削除、画像・動画アップロード、未来日時の公開予約を行えるようにする
- Firebase追加分を一覧・詳細・トップ・What's New・SEOへ反映する

### 実装方針

- Firestoreへコンテンツ別コレクションを追加し、コード内データと公開済みFirebaseデータをサーバー側で統合する
- ID重複時はコード内データを優先し、Firebase未設定・障害時はコード内データだけへフォールバックする
- PortfolioのFirebase追加分は通常画像のみ、Works・Newsは画像と動画、Diaryはアイキャッチ画像に対応する
- 未来の`publishedAt`は管理画面には予約として表示し、公開ページでは時刻到達まで除外する

### 変更予定のファイルと理由

- `lib/firebase/content*.ts`, `lib/firebase/types.ts`: コンテンツCRUD、Storage、公開データ変換のため
- `components/admin/**`: 4種類の管理フォームを追加するため
- `app/{works,portfolio,diary,news}/**`, `app/page.tsx`, `components/layout/Sidebar.tsx`: 公開データ統合とSEO反映のため
- `firestore.rules`, `storage.rules`: 管理者操作とアップロード制限のため

### 検証方法

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- Firebase EmulatorでFirestore・Storageルールの読み込みを確認する

### 懸念点・制約

- コード内の既存データは管理画面の編集・削除対象外とする
- 本番反映には更新したFirestore RulesとStorage Rulesのデプロイが必要

---

## 追加対応: 成果物の本文ブロックと日付表示

### 対応する仕様

- `/news`の手動ニュース・成果物・ポートフォリオ由来の公開日を`yyyy/mm/dd`形式で表示する
- 管理画面の「ワーク」表記を「成果物」へ変更する
- 成果物本文のURLをリンクとして扱い、取得可能な外部URLには日記と同じOGPカードを表示する
- リンク文字列とURLを別々に指定したリンクを複数登録できるようにする
- 画像・動画を本文中の任意位置へ挿入できるようにする

### 実装方針

- Works・NewsのFirebase本文を、文章・リンク・メディアからなる順序付きブロックとして保存する
- 既存の文字列本文と旧`media`配列は後方互換で読み込み、編集時に本文ブロックへ変換する
- 本文ブロックは上下移動と削除に対応し、管理画面で表示順を確定できるようにする
- URLとOGPの描画を日記・成果物・ニュースで共通化する
- 日付表示用の共通フォーマッターを追加し、`/news`の一覧カードとサイドバーのWhat's Newで利用する

### 変更予定のファイルと理由

- `components/admin/AdminContentManager.tsx`: 順序付き本文ブロック編集UI
- `lib/firebase/content.ts`, `lib/firebase/content.server.ts`, `lib/firebase/types.ts`: 本文ブロックの保存・検証・変換
- `components/ui/DiaryBody.tsx`, `components/ui/RichBody.tsx`: リンク化とOGP表示の共通化
- `app/works/[id]/page.tsx`, `app/news/[id]/page.tsx`: 本文ブロック描画
- `components/ui/NewsCard.tsx`, `app/api/content/updates/route.ts`, `components/layout/Sidebar.tsx`: What's Newの日付表示統一
- `firestore.rules`, `SPEC.md`, `README.md`: データ構造・画面仕様・ルールの同期

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- Firebase EmulatorでSecurity Rulesを読み込む

### 懸念点・制約

- OGP取得に失敗したURLは通常のリンクとして表示する
- コード内の既存メディア表示順は変更せず、Firebase本文ブロックのみ任意位置挿入の対象とする

---

## 追加対応: 日記の本文ブロック化

### 実装方針

- 日記にも文章・表示テキスト付きリンク・画像・動画の順序付き本文ブロックを適用する
- 既存の文字列本文とアイキャッチは従来どおり読み込める後方互換を維持する
- 本文の文章を従来の`body`にも保持し、SEO説明の自動生成に利用する

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- Firebase EmulatorでSecurity Rulesを読み込む

---

## 追加対応: Firebase Emulatorの孤立プロセス

### 実装方針

- 起動前にFirebaseの各ポートを確認し、親プロセスが終了したFirebase Emulatorだけを自動終了する。
- 他アプリがポートを使っている場合は停止せず、PIDとコマンドを表示する。

---

## 追加対応: 一覧カードの補足表示

### 実装方針

- 管理画面のポートフォリオ一覧に、登録済み画像の小さなプレビューを表示する。
- 管理画面の日記一覧に本文の先頭100文字を抜粋として表示する。本文ブロックのメディアとリンクは抽出対象外とする。

---

## 追加対応: ニュースの要約廃止

### 実装方針

- 管理画面の要約入力とFirestoreの要約必須項目を廃止する。
- SEO説明未設定時は、本文の文章ブロックの先頭を使用する。
- サムネイル未設定時は共通のデフォルト画像を一覧・詳細・OGPで使用する。

---

## 追加対応: 成果物の説明廃止

### 対応する仕様

- 管理画面の成果物にある独立した「説明」入力を廃止する。
- 成果物の詳細本文とSEO説明の代替値は、本文ブロックの文章から生成する。

### 実装方針

- `Work` / `FirebaseWork` の `description` を廃止し、既存Firestore文書の説明フィールドは読み込み時に無視する。
- 新規保存では説明を保存せず、既存成果物を編集保存した際には旧`description`フィールドを削除する。
- SEO説明が未設定の場合は、成果物本文のプレーンテキスト先頭160文字を使用する。本文が空の場合はタイトルを代替にする。
- サムネイルなしの成果物カードにも説明の代わりとなる独立した要約は表示しない。

### 変更予定のファイルと理由

- `data/works.ts`: データ型と既存データから説明を削除し、本文由来のSEO説明ヘルパーを追加するため。
- `components/admin/AdminContentManager.tsx`, `lib/firebase/types.ts`, `lib/firebase/content.ts`, `lib/firebase/content.server.ts`, `firestore.rules`: 管理画面入力、保存、Firestore検証、読み込みのデータ構造を同期するため。
- `components/ui/WorkCard.tsx`, `app/works/[id]/page.tsx`: 説明の表示・フォールバックを本文ベースへ切り替えるため。
- `SPEC.md`: 成果物の正式データ構造とSEOフォールバックを同期するため。

### 影響範囲

- ポートフォリオの説明は作品キャプションとして詳細画面に表示されるため、今回の廃止対象外とする。
- リンク一覧・カテゴリ一覧の説明は画面上の表示文言であり、対象外とする。
- 任意のSEO説明は明示的なメタデータ上書きとして維持する。

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`

### 懸念点・制約

- 既存Firestoreの旧`description`フィールドは、各レコードを次回編集・保存したときに削除される。全件を即時削除するデータ移行は行わない。

---

## 追加対応: 成果物詳細のサムネイル表示

### 実装方針

- 成果物詳細のメディア領域先頭に`thumbnail`を表示する。
- 旧`media`配列に同じ画像が含まれる場合は、その項目を除外して二重表示を防ぐ。

### 変更予定のファイルと理由

- `app/works/[id]/page.tsx`: サムネイルの先頭表示と重複メディアの除外を行うため。
- `SPEC.md`: 成果物詳細の表示順を同期するため。

---

## 追加対応: 成果物・ポートフォリオのURL ID指定

### 対応する仕様

- 管理画面から成果物とポートフォリオを新規作成するとき、詳細ページのURL IDを指定できるようにする。
- URL IDがコード内データまたは同じFirestoreコレクションの既存データと重複する場合は保存しない。

### 実装方針

- URL IDは半角小文字英数字とハイフンのみ、1〜80文字、先頭・末尾は英数字とする。
- 新規作成・編集時ともURL IDを入力可能とし、変更時は新しいIDへデータを移して旧IDを削除する。旧URLからの転送は行わない。
- アップロード前に形式と既知の重複を検証し、Firestore保存時にもトランザクションで重複を再確認する。
- 重複時は、該当IDと別IDの入力が必要なことが分かるエラー文を表示する。

### 変更予定のファイルと理由

- `components/admin/AdminContentManager.tsx`: URL ID入力、形式検証、コード内・購読済みデータとの重複検証を追加するため。
- `lib/firebase/content.ts`: 新規文書の重複をトランザクションで防ぐため。
- `SPEC.md`: URL IDの入力規則と重複時の動作を正式仕様へ追加するため。

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`

---

## 追加対応: コンテンツ用アイキャッチの自動トリミング

### 実装方針

- 管理画面で成果物・ニュースのサムネイル、日記のアイキャッチを選択した際、一覧カードと同じ16:9比率に中央トリミングした画像を保存する。ニュース・日記の詳細でも一覧カードと同じ最大幅で表示する。
- ポートフォリオの作品画像、および本文ブロック内の画像・動画は元ファイルのまま保存する。

### 変更予定のファイルと理由

- `lib/image/crop.ts`: ブラウザ上で中心トリミングした画像ファイルを生成するため。
- `components/admin/AdminContentManager.tsx`, `app/{news,diary}/[id]/page.tsx`, `app/globals.css`: 対象のアイキャッチ画像だけを保存前にトリミングし、詳細でカードサイズに保つため。
- `SPEC.md`: コンテンツ画像の保存仕様を同期するため。

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 管理画面で対象画像とポートフォリオ画像をそれぞれ選択し、対象だけが16:9になって保存されることを確認する。
## 計測リンクのOGP対応

### 対応する仕様

- 既存の`/go/{token}`を含め、OGPクローラーには計測対象に含めずリンク先のOGPを返す
- リンク先が404、5xx、HTML以外、または取得失敗の場合はサイト標準OGPを返す
- 通常の閲覧者は従来どおり訪問を記録してリンク先へ転送する

### 実装方針と変更ファイル

- `lib/analytics/tracking-ogp.ts`: クローラー判定、同一サイトのOGP取得、HTML生成を独立させる
- `app/go/[token]/route.ts`: クローラーだけOGP HTMLを返し、通常転送と計測は維持する
- `SPEC.md`, `README.md`: 計測リンクのOGP応答とフォールバック仕様を追記する

### 影響範囲・制約

- Firestoreの既存データ構造と既発行トークンは変更しない
- リンク先取得は設定済みサイトまたはリクエスト元と同じoriginだけに制限し、短いタイムアウトを設ける
- X等の外部サービスが保持する既存キャッシュの即時更新は保証しない

### 検証方法

- lint、TypeScript型チェック、production build
- クローラーUAのHTML応答、通常UAの307転送、404先の標準OGPフォールバックを確認する

---

## 追加対応: コイン・チケットのダミー購入

### 対応する仕様

- 設定から4種類のコイン・チケット商品をダミー購入できるようにする
- 青と夜のチケットを併用でき、所持分の画像をようこそ表示の右に並べる
- コイン枚数は `coin.png` の横に表示する

### 実装方針

- `tickets` 配列で複数チケットを保存し、旧 `plan` 値は読み取り互換として統合する
- Firestore transactionで購入状態を更新し、Security Rulesは4商品と同じ増分だけを許可する
- 16px画像はテキストの高さに合わせた等倍表示とし、既存の `pixel-image` と `unoptimized` を適用する

### 変更予定のファイルと理由

- `components/auth/FirebaseAuthProvider.tsx`, `lib/firebase/types.ts`: 購入操作と複数チケット状態のため
- `components/auth/AccountControls.tsx`, `app/globals.css`: アカウント表示と購入UIのため
- `firestore.rules`: ダミー商品に一致する更新のみ許可するため
- `SPEC.md`, `README.md`: データ構造と運用仕様を同期するため

### 影響範囲

- 通常ユーザーの固定アカウント表示、設定モーダル、Firestoreユーザー文書
- 管理者表示と旧 `plan` データの表示互換は維持する

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- Firebase Emulatorで各4商品の購入、両チケット併用、再読み込み後の保持、未定義の残高変更拒否を確認する

---

## 追加対応: Stripeコイン・チケット決済

### 対応する仕様

- コイン2商品をStripe単発決済、青・夜チケットを個別のStripeサブスクリプションとする
- Webhookで決済、更新、支払い失敗、契約終了をFirestoreへ反映する
- 環境変数のデバッグフラグでStripeを呼ばない購入を残す

### 実装方針

- Firebase IDトークンをサーバーで検証し、Price IDはサーバー環境変数からのみ参照する
- Stripeが返すCheckout URLへブラウザを遷移させ、クライアントで残高を更新しない
- Webhook署名を検証し、StripeイベントID単位で冪等に処理する
- 青チケットは初回契約と定期更新ごとに30コインを付与する

### 変更予定のファイル

- `app/api/account/{checkout,webhook,portal}/route.ts`: Checkout Session作成、購入Webhook受信、Customer Portal遷移
- `lib/accountPurchaseProducts.ts`, `lib/accountPurchases.server.ts`, `lib/stripeWebhook.ts`: 商品定義、Firestore反映、署名検証
- `components/auth/**`: 購入API呼び出しとCheckout遷移
- `.env.example`, `.env.local`, `README.md`, `SPEC.md`, `firestore.rules`: 設定・仕様・データ保護の同期

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- Firebase Emulatorでデバッグ購入とクライアント直接更新の拒否を確認する
- Stripeサンドボックスで単発決済、両サブスク、Webhook再送、支払い失敗、解約を確認する

---

## 追加対応: Message画面の応援・支援リプライ

### 対応する仕様

- Message画面のスマートフォン風エリア内の下部に、投稿へ重なる管理者以外向けの角丸「応援する」ボタンと支援モーダルを追加する
- 支援額は50円を初期値とし、`+100`、`+1000`と表示名入力から既存Stripe Checkoutへ進める
- ログイン中の通常ユーザーはアカウントのユーザー名を表示名へ初期入力し、モーダル内で変更可能にする
- 通常メッセージも投稿・編集時点の管理者名をFirestoreへ保存し、Message画面と左サイドバーでアイコン・名前・日時を表示する
- Message画面から開始した決済の完了・キャンセル後は`/messages`へ戻す
- 管理者だけがMessage画面の未返信支援メッセージ左側に表示されるリプライ記号、または返信枠内に表示される編集記号から、1件のリプライを保存・編集できる。作成日時はRedisへ保存して維持し、管理者名は編集時点の管理者名へ更新する。Message画面と左サイドバーの両方で元メッセージ直下に通常メッセージと同じ四角い枠・アイコン・名前を用いて表示する

### 実装方針

- Stripe Checkoutと支援メッセージWebhookは既存処理を共用し、送信元を許可済みの値としてサーバー側で判定して戻り先だけを切り替える
- リプライは支援メッセージIDに紐づけてRedisへ保存し、公開メッセージ取得時に支援メッセージへ結合する
- リプライ保存APIはFirebase IDトークンとFirestore上の管理者権限を検証する
- 保存後はクライアント状態を更新し、再読み込みなしでMessage画面へ反映する

### 変更予定のファイルと理由

- `components/messages/MessagesView.tsx`, `components/messages/MessageSupportForm.tsx`: 応援モーダル、管理者リプライ入力、即時反映
- `components/messages/usePublicMessages.ts`, `components/ui/MessagePanel.tsx`, `data/messages.ts`: リプライを含む公開データと両表示箇所への反映
- `app/api/bokin/checkout/route.ts`: Message画面用の安全な戻り先分岐
- `app/api/messages/support-replies/[messageId]/route.ts`, `lib/bokinMessages.ts`: 権限検証済みリプライ保存とRedis読み書き
- `app/globals.css`: 応援モーダル、リプライ操作、入れ子表示のレスポンシブスタイル

### 影響範囲

- `/messages`、左サイドバーのMessageパネル、既存募金Checkout、支援メッセージ取得API
- 既存の募金ページ、おみくじ完了画面、通常メッセージ投稿は従来動作を維持する

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 一般ユーザー・未ログイン・管理者それぞれの表示、金額加算、Checkout戻り先、管理者以外のAPI拒否、両Message表示でのリプライを確認する

---

## 追加対応: Works ツール開発「お題メーカー」

### 対応する仕様

- 既存のお題生成処理とお題データを移植し、ボタン操作でランダムなお題を表示する
- 毎週月曜日08:00（日本時間）以降の週次お題を固定表示し、選ばれたお題のハッシュタグをコピーできるようにする
- 既存の直近30件の履歴を引き継ぎ、同じお題の連続選出を避ける
- 週次お題をDiscordへWebhook投稿し、MacのLaunchAgentに依存しない定期実行へ移行する
- 週次お題をハッシュタグ付きでXへ投稿し、Production専用フラグと投稿状態でAPIの不要利用・重複投稿を防ぐ
- 初回公開時などはFirebase Consoleから当週のお題を手動登録できるようにする

### 実装方針

- お題選出処理をブラウザとサーバーで共有できる純粋関数へ分離し、単一60%・2カテゴリ40%、禁止カテゴリ組み合わせ、最大20回の履歴回避を維持する
- `odaiWeeklyTopics/{YYYY-MM-DD}` を週次お題の正本とし、文書IDは日本時間で月曜08:00から始まる期間の月曜日とする
- Vercel Cronから毎日08:00 JSTに保護されたRoute Handlerを呼び、当週文書の作成、未送信Discord投稿の再試行、投稿状態の保存を行う
- X投稿は既存のOAuthトークン更新処理を再利用し、Vercel Production・専用フラグ有効・ドライラン無効の場合だけ実行する
- クライアントのランダム抽選結果はFirestoreへ保存せず、画面内履歴と移行済み履歴だけで連続重複を避ける
- Firestoreの週次文書はAdmin SDKからのみ読み書きし、公開クライアントへ直接権限を付与しない

### 変更予定のファイルと理由

- `data/odai.json`, `data/odai-history.json`: 既存のお題候補と直近30件の履歴を移植するため
- `lib/odai/generator.ts`: お題生成・履歴照合・ハッシュタグ整形を共通化するため
- `lib/odai/weekly.server.ts`: 日本時間の週判定、Firestore保存、Discord送信状態を管理するため
- `app/api/cron/weekly-odai/route.ts`, `vercel.json`: 定期実行エンドポイントとスケジュールを追加するため
- `components/works/OdaiMaker.tsx`: 今週のお題、ランダム抽選、コピー操作を提供するため
- `data/works.ts`, `app/works/[id]/page.tsx`, `app/globals.css`: サムネイルなしでWorksへ登録し、詳細UIを追加するため
- `.env.example`, `README.md`, `SPEC.md`: 環境変数、手動登録方法、運用仕様を同期するため

### 影響範囲

- `/works` と `/works/odai-maker`、Firebase Admin SDK、Vercel Production Cron、Discord Webhook
- 既存成果物の表示順・詳細表示と、既存Firebaseクライアント権限は維持する

### 検証方法

- お題生成関数の単一・組み合わせ・禁止ペア・履歴回避・ハッシュタグ整形を確認する
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- Firebase Emulatorで手動週次文書の表示、同一週の再生成防止、Webhook未設定時のエラーを確認する
- モバイル幅を含め、抽選・コピー・状態通知・横スクロールの有無を手動確認する

### 懸念点・制約

- Vercel HobbyではCronの実行時刻が指定時刻から遅れる場合がある
- Discord Webhookへの送信成功後、Firestoreへ投稿済みを記録する前に処理が中断した場合は再試行で重複する可能性がある
## 追加対応: 独立した分析用リンクと裏ページ表示の修正

### 対応する仕様

- メッセージに紐づく計測リンクはそのまま表示する
- X以外のSNSやサービスでも使える、メッセージに依存しない分析用リンクを管理画面から追加できるようにする
- アクセス分析を「メッセージ」と「分析用リンク」のタブで分ける
- モバイルの管理画面メニューは1列の縦並びにする
- 裏作品の二択画像はモバイルでも初期画像のフェードアウト完了後に結果画像をフェードインする
- 裏作品へ直接アクセスした場合も、ログイン・裏ページ注意モーダルは黒画面ではなく裏Home相当のフレーム上に表示する
- 裏ページでも管理者には表ページと同じサイドバー上部に管理画面ボタンを表示する

### 実装方針

- `trackingLinks`文書に用途と表示名を追加し、旧データは従来のメッセージ用として後方互換で読み込む
- 管理者APIと既存の匿名集計・Bot除外・OGP応答を再利用し、分析画面内に独立リンク作成フォームを追加する
- 詳細モーダルと日別・月別グラフは両タブで共通利用する
- モバイル幅で管理項目グリッドを1列にする
- 裏ページ共通フレームをゲートの背景として常時描画し、未認証時は裏Home内容を背景に固定してモーダルだけを前面表示する
- 裏ページの共通サイドバーで管理者ロールを確認し、既存の管理画面導線を再利用する
- 二択画像はフェードの段階をReactの状態で分け、ブラウザの遅延transition解釈に依存しないようにする

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md`: 追加仕様と実装計画の記録
- `lib/analytics/**`, `app/api/analytics/**`: リンク用途・名前を保存し共通集計するため
- `components/admin/AdminTrafficAnalytics.tsx`, `app/globals.css`: タブ、独立リンク作成UI、モバイルメニューのため
- `components/back-alley/BackAlleyFrame.tsx`, `BackAlleyGate.tsx`: 裏Home背景上の認証モーダルのため
- `components/back-alley/TwoChoiceR18Scene.tsx`, `app/globals.css`: モバイルでも安定する段階的なフェードのため

### 影響範囲

- 管理画面のアクセス分析と管理項目メニュー
- 既存のメッセージ内計測リンクと`/go/{token}`の転送・集計
- 裏ページ未ログイン・未確認時の表示とR18作品の二択アニメーション

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 管理画面で両タブの分離、独立リンクの作成、詳細表示、コピーとモバイル1列表示を確認する
- モバイル相当幅で裏作品のフェード順序と、直接URLで各ゲートが裏Home上に表示されることを確認する

### 懸念点・制約

- 旧計測リンクに用途フィールドはないため、既存仕様を維持してメッセージタブへ表示する
- Firebase Admin SDKが使用できない環境では実データの転送・集計の手動確認は行えない

---
# Next.js 2026年10月セキュリティ更新

## 対応する仕様

- 2026年10月14日公開の Next.js 公式セキュリティ更新を取り込む
- 現行の App Router 構成と既存機能を維持する
- Next.js が使用する `sharp` を修正済みの 0.35.5 以上にする

## 実装方針

- サポート終了済みの Next.js 14.2.30 から、影響を抑えつつ修正を取り込める Maintenance LTS の 15.5.28 へ更新する
- React / React DOM と型定義の互換性を確認し、`eslint-config-next` を Next.js と同じ 15.5.28 へ揃える
- Next.js 15 で Promise 化された `params` / `searchParams` などの API 呼び出しを必要な範囲で移行する
- `next lint` は Next.js 15 で使用可能なため、検証後に必要がなければスクリプトを維持する

## 変更予定のファイルと理由

- `package.json`, `package-lock.json`: Next.js と関連依存関係を修正済み版へ更新するため
- `SPEC.md`: 実際のフレームワーク主要バージョンと仕様を一致させるため
- `app/**`: Next.js 15 のルート型と動的 API の変更に必要な場合のみ対応するため

## 影響範囲

- App Router のページ、レイアウト、Route Handler、メタデータ生成
- React のサーバー／クライアントコンポーネント
- 本番ビルドと lint / TypeScript 検証

## 検証方法

- `npm ls next react react-dom sharp`
- `npm audit --omit=dev`
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 開発サーバーで主要ページと API の応答を確認する

## 懸念点・制約

- Next.js 14 から 15 へのメジャー更新のため、非同期化されたルート API に局所的な移行が必要になる可能性がある
- 外部サービスの本番送信や Firebase Rules のデプロイは行わない

---

## 2026-11-19 企業サイト・サークルサイト分離

### 対応する仕様

- `/`を企業用トップへ刷新し、自社プロダクトと月額制開発支援「かかりつけ開発室」を案内する
- 既存の平成レトロデザインはサークル活動用として`/circle`から案内し、既存コンテンツのURLは維持する
- `/products`で企業トップと同じ6製品を案内し、正式情報が登録された製品だけ`/products/[id]`の個別LPを公開する
- `/kakaritsuke`にサービス概要、対応領域、開発例、開発体制、料金、進め方、相談導線を設ける
- `/about`を企業情報、`/contact`を開発相談へ置き換え、従来のレトロ表示は`/circle/about`と`/circle/contact`へ移す
- 追加されたSVGロゴ2点を企業ヘッダーとファビコンに使用し、PNGバナーをWebPへ変換する

### 実装方針

- 企業ページ専用の`CorporateLayout`、ヘッダー、フッターを追加し、時間帯テーマやサイドバーを持つ既存`SiteFrame`と分離する
- 企業用CSSは`.corporate-site`以下へスコープし、既存のレトロページへの影響を防ぐ
- 企業用の色と支給バナーは維持し、参考サイトの広い余白、大きな日本語見出し、細い罫線によるフラットなカード表現を取り入れる
- 企業用CSSのグラデーション、過度な角丸、ピル型の装飾を撤去し、シャドウを使わない簡潔なスタイルへ統一する
- バナー上のキャッチコピーを削除し、企業トップ、各LP、フォームの背景を白へ統一する。フッターのみ黒背景とする
- セクションの区切りは背景色や装飾線ではなく余白で示す。料金プランは比較しやすさを保つため、通常角丸の簡潔なカードで表示する
- 参考LPに合わせ、かかりつけ開発室は画像、見出し、本文を縦に読む最大900pxの1カラム構成へ整理する
- カードは非対称角丸を使用せず、必要な箇所だけ12pxの通常角丸と細い外枠で表示する
- 企業トップは会社紹介、空のサムネイルを持つ6件のプロダクト一覧、かかりつけ開発室の簡潔な紹介と開発相談導線だけに整理する
- 会社紹介は中央揃えとし、主見出しは控えめな大きさで表示する。見出し下やセクション間に装飾用の区切り線を置かない
- トップのプロダクトカードは固定幅の横一列で折り返さず、マウス、タッチ、キーボードで横スクロールできる領域にする
- かかりつけ開発室の紹介文と開発相談ボタンは中央揃えで縦に配置する
- 企業フッターは黒背景とし、文字とリンクを白系で表示する
- 共通セクションの上下余白、見出し下余白、LPヒーロー、商品詳細、CTA、フッターの余白を詰め、縦方向に間延びしないリズムへ統一する
- 企業ページのセクション見出しを中央揃えの控えめなサイズに統一し、ヘッダーバナー以外はコンパクトな文字組みで見せる
- トップと`/products`の6件を企業用の共通データへ一本化し、1つの見出し、概要、個別LPのメタデータを同じデータから表示する
- 料金プランの画面表示は「10万」「20万」「40万」とし、単位を別要素で「円／月（税別）」と表示する
- ヘッダーのロゴマークはSVGのまま、バナーは変換後WebPをNext.js`Image`で表示する
- `data/works.ts`は従来の`/works`用として維持し、企業用プロダクトは企業トップと一覧ページで共有する専用データとして管理する
- 問い合わせは既存のバリデーションとAPIを再利用し、企業レイアウトで時間帯テーマへ依存しないフォームを追加する
- サークル用サイドバーのTop、About、Contactはサークル用URLへ更新する
- 本名と顔写真は公開せず、創業者名は「ゆきみ」、個人紹介は「開発体制」へ置き換える
- トップの主見出しを「YukimiWorksはどんな小さな課題も見逃しません」へ変更し、「開発相談へ」は`/kakaritsuke`へ接続する
- 会社情報ページにも共通バナーを配置し、トップと視覚的な一貫性を持たせる

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md`: 既存仕様と競合する新しいサイト区分と検証方法を正式化する
- `public/brand/*`: ロゴ、ファビコン、変換後バナーを実行時参照可能な素材として配置する
- `components/corporate/*`: 企業ページ共通レイアウト、ナビゲーション、フッター、開発相談フォームを分離する
- `components/corporate/CorporateBanner.tsx`, `components/corporate/CorporateProductList.tsx`: トップと会社情報のバナー、トップと一覧のプロダクト表示を共通化する
- `app/page.tsx`, `app/products/**`, `app/kakaritsuke/page.tsx`, `app/about/page.tsx`, `app/contact/page.tsx`: 企業ページと各LPを実装する
- `app/circle/**`: 既存トップ、会社紹介、問い合わせハブをサークル側で維持する
- `components/layout/Sidebar.tsx`: レトロナビゲーションをサークル側の導線に合わせる
- `app/globals.css`, `app/layout.tsx`, `data/siteConfig.ts`: 企業デザイン、メタデータ、ファビコンを更新する
- `data/corporateProducts.ts`: 企業トップとプロダクト一覧で共有する6製品を一元管理する

### 影響範囲

- トップ、会社情報、問い合わせの見た目と導線
- 既存Worksデータを使った新しいプロダクト一覧と詳細
- サークル側サイドバーのナビゲーション
- 既存API、Firebase、管理画面、裏ページのデータ構造は変更しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- ブラウザ使用は別途許可が必要なため、本作業ではHTML構造、画像寸法、ビルド結果、静的なコード確認を行い、画面の手動確認は未実施として報告する
- 既存の`/works`、`/portfolio`、`/diary`、`/news`、`/links`、`/messages`が引き続きビルド対象となることを確認する
- 完了前に`git diff --check`と差分を確認する

### 懸念点・制約

- 自社プロダクトのストア別CTAは、現在のWorksデータに登録されているリンクのみ表示できる
- かかりつけ開発室の実写バナーと開発事例画像は未提供のため、明確なプレースホルダーとする
- 法的な契約類型、再委託、AI利用、解約条件の確定は別途専門家の確認を前提とし、サイトで未確定条件を断定しない

---

## 2026-11-20 企業ページの一覧・お問い合わせ・会社情報整理

### 対応する仕様

- ユーザーの追加指示を優先し、`/products`ではカードの形を維持して複数段に折り返す
- 共通ヘッダーとフッターの「開発相談」を「お問い合わせ」へ変更する
- `/contact`を「開発のご相談」「サービス・アプリのお問い合わせ」「その他のお問い合わせ」の3導線に分ける
- `/about`は会社情報だけを掲載する簡潔なページとする
- メインページの「かかりつけ開発室」を「開発のご支援」へ変更し、説明文を指定位置で改行する

### 実装方針

- トップページの横スクロール型プロダクト一覧は維持し、専用一覧ページはカードを画面幅に応じて3列、2列、1列で折り返す
- 既存の問い合わせAPIとバリデーションを再利用し、3種類の企業向けフォームページへ接続する
- 開発相談とその他のお問い合わせは種別を送信データに含め、受信メールの件名と項目名を分ける
- 会社情報は定義リストだけで構成し、紹介文、強み、バナー、CTAを削除する
- 代表者名、設立年月日、法人番号は値が未提供のため、推測せず「後日記載」と表示する

### 変更予定のファイルと理由

- `components/corporate/CorporateLayout.tsx`: 共通ナビゲーションの文言変更
- `components/corporate/CorporateProductList.tsx`, `app/products/page.tsx`, `app/globals.css`: 専用一覧ページの縦並び表示
- `app/contact/**`, `components/corporate/*InquiryForm.tsx`: 3種類の問い合わせ導線とフォーム
- `lib/validations.ts`, `app/api/contact/inquiry/route.ts`: 問い合わせ種別の安全な受け渡し
- `app/about/page.tsx`: 会社情報だけの表示へ整理
- `app/page.tsx`: 開発支援セクションの見出しと説明文を更新

### 影響範囲

- 企業サイト共通ヘッダー・フッター
- 自社プロダクト専用一覧ページ
- 問い合わせハブ、各フォーム、問い合わせ通知メール
- 会社情報ページ

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- `git diff --check`
- ブラウザ確認は許可が必要なため、許可がない場合は未実施として報告する

### 懸念点・制約

- 代表者名、設立年月日、法人番号の確定値は別途反映が必要

# 会社HP・サークルHP運用再編

## 追加対応: サークル表記とTop最新情報

- 共通ヘッダーの「溶けたアイス」直上へ「同人サークル」を表示する
- TopのWelcome直下へニュース・作品・グッズの最新情報を表示する
- 各カードは中央トリミングした正方形サムネイル、その下に1行のタイトルだけを縦に配置する
- 既存の公開日時順取得と管理画面データを再利用し、一覧ページへの導線を維持する
- デスクトップでは最新8件、モバイルでは最新3件を初期表示し、それ以上はボタンで展開する
- ニュース、作品、グッズの見出しと左メニューへ指定の16pxドット絵を原寸表示し、見出しの英語併記を削除する
- アイコン付き見出しでは左右の雪マークを非表示にする
- 左サイドバーの`What's New`を「新着」へ変更する
- 左サイドバーの`Message`見出しを「メッセージ」へ変更する

## 対応する仕様

- `SPEC.md`「2026年11月23日 会社HP・サークルHP運用再編仕様」
- 会社HPのプロダクトはコード管理、サークルHPは認証済み管理画面からの更新を維持する
- サークル公開ページをTop、ニュース、作品、グッズ、メッセージへ整理する
- 裏ページを廃止し、R18作品・メッセージを通常ページへ安全に統合する

## 実装方針

- 企業用`corporateProducts`と企業ページはコード管理のまま変更しない
- サークル共通ヘッダー、Welcome、サイドメニューを「溶けたアイス」向けに変更する
- Worksはサンプルだけをコードに残し、Firebase管理画面から追加できる既存経路を維持する
- グッズ専用ページを追加する
- 募金バナーと独立ページへの通常導線を外し、Message内の支援フォームは維持する
- 既存のR18用Firestore / Storage保存先と保護画像部品は再利用し、`backAlleyConfirmed`を公開条件から外す
- 通常WorksとMessageが、ログイン済みかつ`adultConfirmed`がtrueのときだけR18データを購読する
- 旧ページは新しい対応先へリダイレクトし、孤立リンクと旧ナビゲーションを残さない

## 変更予定ファイルと理由

- `SPEC.md`, `plan.md`: 優先仕様と実装・検証方針の明文化
- `components/layout/**`, `components/sections/WelcomeSection.tsx`, `app/circle/page.tsx`: サークル名称、挨拶、メニュー、公開導線の変更
- `data/works.ts`, `app/works/**`, `components/back-alley/**`: Worksの整理とR18作品の通常ページ統合
- `app/goods/page.tsx`: グッズ専用ページの追加
- `components/messages/**`, `components/admin/**`: 通常MessageでのR18表示と管理用文言・項目の整理
- `firestore.rules`, `storage.rules`: R18の認可条件をログイン+表示設定へ変更
- `next.config.mjs`: 廃止ページの転送

## 影響範囲

- サークル共通レイアウト、モバイルメニュー、What's New、Message、Counter
- Firebaseユーザープロフィールの成人確認状態
- R18作品・メッセージのFirestore / Storage読み取り
- 旧Portfolio、Diary、Link、Circle About / Contact、Back Alley、募金ページのURL

## 検証方法

- lint、TypeScript型チェック、production build
- 旧導線・裏ページ導線・募金バナーが残っていないことを検索確認
- 未ログイン / R18設定OFFでR18購読を行わず、設定ONでR18作品・メッセージを購読するコードパスを確認
- カウンター処理が変更されていないことを差分確認
- ブラウザ確認はユーザー許可が得られた場合のみ実施する

## 懸念点・制約

- 既存R18データは破壊的移行を避けるため保存先名を維持する
- 本番Firebase上の既存データ削除やRulesデプロイは、このコード変更とは別にデプロイ操作が必要

## 2026年11月26日 企業プロダクト更新

### 対応する仕様

- 自動SNS運用と営業メール自動化運用を削除する
- 社内情報検索システムの名称、概要、詳細文、画像を支給内容に更新する
- FANPORTの表示名をPORTLINKへ変更し、支給画像をサムネイルと個別LPで使用する

### 実装方針と影響範囲

- `data/corporateProducts.ts`を正本とし、企業トップ、一覧、個別LP、メタデータへ一貫して反映する
- 概要と詳細文を分離し、一覧の情報量は維持しながら個別LPで指定文を表示する
- 削除対象の個別URLは静的生成対象から外れ、データ参照時は404とする
- 支給PNGを`public/products/`に配置し、一覧と個別LPで使用する

### 変更予定ファイル

- `SPEC.md`, `plan.md` — 仕様と実装・検証方針の更新
- `data/corporateProducts.ts` — 製品の削除と社内検索製品の更新
- `app/products/[id]/page.tsx` — 個別LPの詳細文と画像表示
- `public/products/local-llm-search-thumbnail.png` — 支給画像
- `public/products/portlink-thumbnail.png` — PORTLINKの支給画像

### 検証方法

- 旧製品名・IDの残存参照を検索する
- lint、TypeScript型チェック、production buildを実行する
- ブラウザは利用せず、ビルド結果と画像属性を確認する

## 2026年11月26日 企業プロダクト個別LPの情報拡充

### 対応する仕様

- 4製品に「カテゴリ」「キャッチフレーズ」「こんな課題に」「できること」を登録する
- 個別LPは同じ見出し構成で、支給文言を短く読みやすく表示する
- 個別LPはサムネイルの下にタイトルとキャッチフレーズを表示する
- 一覧カードと個別LPの最下部にカテゴリを単色のバッジで表示し、キャッチフレーズを概要として再利用する
- 一覧カード全体を個別LPへのリンクとし、カテゴリバッジは「詳しく見る」と同じ最下行の右端に配置する

### 実装方針と影響範囲

- `data/corporateProducts.ts`を正本とし、製品固有の本文を構造化データで管理する
- `CorporateProductList`と`/products/[id]`で同じカテゴリ・概要を再利用する
- 既存の画像、URL、一覧レイアウトは維持する

### 変更予定ファイル

- `SPEC.md`, `plan.md` — 仕様と実装・検証方針の追記
- `data/corporateProducts.ts` — 4製品の構造化した紹介文を登録
- `app/products/[id]/page.tsx` — 共通テンプレートによる個別LP表示
- `components/corporate/CorporateProductList.tsx` — 一覧へカテゴリを追加
- `app/globals.css` — 個別LPの見出し、リスト、カテゴリの表示調整

### 検証方法

- lint、TypeScript型チェック、production build
- 4製品すべてに必須項目があることを型とデータで確認する
- 旧製品名と旧概要の残存参照を検索する
- ブラウザ確認は、ユーザーの許可が得られた場合のみ実施する

## 2026年11月26日 サービスお問い合わせ項目の整理

### 対応する仕様

- 対象サービスは`PORTLINK`、`MEGA製作所`、「その他」の3件とする
- お問い合わせ種別は「不具合報告」「要望」「質問」から必須選択する

### 実装方針と影響範囲

- `data/appServices.ts`を選択肢の正本とし、画面とAPIで同じ許可値を使用する
- フォームにお問い合わせ種別の`select`を追加し、メール本文に対象サービスと種別の表示名を含める
- API側で対象サービスと種別を列挙値として検証する

### 変更予定ファイル

- `SPEC.md`, `plan.md` — 仕様と検証方針の更新
- `data/appServices.ts` — サービスとお問い合わせ種別の選択肢を定義
- `lib/validations.ts` — 送信値の列挙検証を追加
- `components/corporate/CorporateAppInquiryForm.tsx`, `components/ui/AppServiceForm.tsx` — 選択項目と送信データを更新
- `app/api/contact/app/route.ts` — メールの件名と本文に種別を反映

### 検証方法

- サービス選択肢と種別選択肢の定義を検索確認する
- lint、TypeScript型チェック、production buildを実行する
- ブラウザ確認はユーザー許可が得られた場合のみ実施する

## 2026年11月26日 企業サイトのモバイルヘッダー調整

### 対応する仕様

- スマートフォン幅では横長バナーの全体を画面幅に合わせる
- ヘッダーはタイトルの右側にお問い合わせボタン、その右側にハンバーガーメニューを配置する
- 通常のナビゲーションはハンバーガーボタンから展開する
- ハンバーガーボタンの外枠は表示しない
- かかりつけ開発室の開発事例は、スマートフォン幅で区切り線を表示しない

### 実装方針と影響範囲

- `CorporateLayout`にモバイル専用のアクションと折りたたみナビゲーションを追加する
- 折りたたみは標準の`details` / `summary`を使い、キーボード操作と展開状態の意味を維持する
- 720px以下だけでデスクトップナビを非表示にし、モバイル専用ヘッダーを表示する
- バナー画像はモバイルで`width: 100%`、`height: auto`とし、固定最小高さと`cover`によるトリミングを解除する

### 変更予定ファイル

- `SPEC.md`, `plan.md` — モバイル表示仕様と検証方針の追記
- `components/corporate/CorporateLayout.tsx` — お問い合わせボタンとハンバーガーメニューの追加
- `app/globals.css` — モバイルヘッダーとバナー寸法の調整

### 検証方法

- lint、TypeScript型チェック、production buildを実行する
- モバイル専用スタイルが720px以下に限定され、デスクトップ表示に影響しないことを差分で確認する
- ブラウザでの幅・開閉操作確認は、ユーザーの許可が得られた場合のみ実施する

## 2026年11月26日 外部公開中のアプリポリシー再整備

### 対応する仕様

- Cocoaとシロクロ会計の外部公開中プライバシーポリシーURLを維持する
- 2ページを現在の企業HPの共通ヘッダー、フッター、書体、配色に合わせる
- サイト内にCocoaまたはシロクロ会計ページへの新しい導線は追加しない

### 実装方針と影響範囲

- 既存のポリシー本文とURLを維持し、`SiteFrame` / `RetroPanel`から`CorporateLayout`へ移行する
- 企業ページ共通の法務文書スタイルを追加し、2ページで再利用する
- Cocoaにもtitle、description、canonicalを設定し、外部公開ページとしてメタデータを整える

### 変更予定ファイル

- `SPEC.md`, `plan.md` — 対象URL、デザイン、導線の制約を明文化
- `app/cocoa/privacy-policy/page.tsx` — Cocoaポリシーを企業デザインへ移行
- `app/sirokuro/privacypolicy/page.tsx` — シロクロ会計ポリシーを企業デザインへ移行
- `app/globals.css` — 企業向け法務文書スタイルを追加

### 検証方法

- 対象URLがビルド結果に含まれることを確認する
- 両ページへの新しい内部導線が追加されていないことを検索確認する
- lint、TypeScript型チェック、production buildを直列で実行する

## 2026年11月26日 PORTLINK対応SNSの追加

- PORTLINKの個別LPで、カテゴリバッジの直前に「対応SNS」を追加する
- 正式表記で`X`、`Instagram`、`Threads`、`Bluesky`、`Misskey`を箇条書きにする
- `data/corporateProducts.ts`に任意の対応SNS配列を追加し、共通個別LPがデータのある製品だけを表示する
- 型チェック、lint、production buildと、PORTLINK以外に該当セクションが出ないことを検証する

## 2026年11月26日 企業・サークルのOGPとfavicon分離

### 対応する仕様

- 企業ページは`/brand/yukimi-works-favicon.svg`と、ロゴの横に会社名を置いた軽量WebPのOGPを使用する
- サークルページは`/logo/yukimi_works_favicon.png`と、昼テーマのヘッダーを再現した軽量WebPのOGPを使用する
- 作品・記事詳細の個別OGPは維持する

### 実装方針

- OGP生成スクリプトで企業は既存SVGロゴを使い、サークルは支給スクリーンショットを中央トリミングして1200×630pxのWebPを生成する
- 企業用メタデータはルートレイアウトで維持する
- サークルの入口と既存URLの各セグメントに共通メタデータレイアウトを追加し、URLを変更せず継承先を分ける

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 用途別の画像と継承方針を明文化
- `scripts/generate-ogp-images.mjs`, `scripts/assets/toketa-ice-og-source.png`, `package.json` — OGP画像の再生成手順とサークル画像の元データを定義
- `public/brand/yukimi-works-og.webp`, `public/logo/toketa-ice-og.webp` — 用途別の既定OGP画像
- `lib/siteMetadata.ts`, `app/layout.tsx` — 企業・サークルの共通メタデータを定義・適用
- `lib/analytics/tracking-ogp.ts` — 計測URLのOGP取得失敗時もリンク先の用途に応じた画像を使用
- `app/circle/layout.tsx`, `app/works/layout.tsx`, `app/news/layout.tsx`, `app/goods/layout.tsx`, `app/messages/layout.tsx`, `app/bokin/layout.tsx` — サークル側URLに共通設定を継承

### 影響範囲

- OGPとTwitter Cardの既定画像、faviconの継承
- `/circle`、`/works`、`/news`、`/goods`、`/messages`、`/bokin`配下
- 個別画像を持つ`/works/[id]`と`/news/[id]`のOGP画像は影響対象外

### 検証方法

- 生成画像の寸法、WebP形式、ファイル容量、表示内容を確認する
- メタデータの継承と個別OGPの保持をコードとproduction buildで確認する
- lint、TypeScript型チェック、production buildを実行する
- ブラウザ確認は許可が必要なため行わず、生成画像はローカル画像検査で確認する

## 2026年11月27日 お題メーカーの復活と移転

### 対応する仕様

- 過去のお題メーカーを`/circle/odai-maker`に復活させる
- 旧`/works/odai-maker`は新URLへ恒久転送する
- サイト内にお題メーカーへの新しい導線は追加しない

### 実装方針と変更予定ファイル

- `app/circle/odai-maker/page.tsx` — 既存のお題生成UIと週次お題を使った独立ページを復活させる
- `next.config.mjs` — 旧URLから新URLへ恒久転送する
- `lib/odai/generator.ts`, `tests/odai/generator.test.ts`, `README.md` — 週次投稿と運用記載のURLを新URLへ揃える
- `app/works/[id]/page.tsx` — 旧Works詳細に残るお題メーカー専用分岐を削除する
- `SPEC.md`, `plan.md` — 正式URL、転送、導線非追加を明文化する

### 影響範囲と検証方法

- お題メーカーの公開URL、canonical、週次X投稿のURL、旧URLの転送が対象
- メニューや一覧データは変更せず、新しい導線を作らない
- お題生成テスト、lint、型チェック、production buildを実行する
- ブラウザ確認はユーザーの許可が必要なため未実施とする

## 2026年11月27日 サークル管理画面のURL移転

### 対応する仕様

- サークル用コンテンツの管理画面は`/circle/admin`を正式URLとする
- 旧`/admin`はクエリパラメータを維持して`/circle/admin`へ恒久転送する

### 実装方針

- 管理画面本体を`app/circle/admin/page.tsx`へ移し、管理画面内のURL状態も新URLを正本とする
- `next.config.mjs`に旧URLの恒久転送を定義し、ブックマークと旧導線を切らさない
- アカウント導線とX OAuth完了後の戻り先を新URLへ統一する

### 変更予定のファイルと理由

- `SPEC.md`, `README.md`, `plan.md` — 正式URLと移行方針、ローカル運用手順を明文化するため
- `app/circle/admin/page.tsx`, `app/admin/page.tsx`, `next.config.mjs` — 管理画面を移転し、旧URLを恒久転送にするため
- `components/admin/AdminPagePanel.tsx`, `components/admin/AdminMessageManager.tsx` — 画面内のクエリ遷移を新URLにするため
- `components/auth/AccountControls.tsx`, `app/api/x/callback/route.ts` — 管理者導線と外部認証後の戻り先を新URLにするため

### 影響範囲

- 管理画面のURL、管理者向けリンク、X OAuthの完了後遷移
- Firebaseの管理者権限検証、Firestore / Storageルール、管理機能本体は変更しない

### 検証方法

- `/admin`から`/circle/admin`への恒久転送とクエリ維持をbuild結果と設定で確認する
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- コード検索で、転送元定義以外の運用中`/admin`導線が残っていないことを確認する

### 懸念点・制約

- ブラウザ確認はユーザーの許可が必要なため、許可がない場合は未実施とする

## 2026年12月6日 Canvasブラウザゲームの初期検証

### 対応する仕様

- 左メニューにブラウザゲーム専用ページを追加する
- 「テストゲーム」を1件公開し、640×360のCanvasに「こんにちは」を描画する
- ゲーム内容は通常のHTML要素に重ねず、文字もCanvasに描画する
- 固定論理座標と表示サイズ、端末ピクセル密度を分離する

### 実装方針

- サイトの既存`DotGothic16`の読み込み完了後、Canvas 2Dの`font`に計算済みのフォントファミリーを設定する
- 共通Canvasは論理解像度と`devicePixelRatio`から描画バッファを作り、描画API側には論理座標を渡す
- 一覧・詳細の外枠は`SiteFrame`、`RetroPanel`、既存カード・詳細スタイルを再利用する

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — 公開URL、メニュー、Canvas共通規格を明文化するため
- `components/layout/Sidebar.tsx`, `data/siteMap.ts`, `app/sitemap.ts` — メニューと公開ページ導線を追加するため
- `data/browserGames.ts`, `components/games/*`, `app/games/**` — ゲーム定義、共通Canvas、一覧、テストゲームを実装するため
- `app/globals.css` — Canvasの比率維持と既存デザインに合わせた表示を定義するため

### 影響範囲

- サークルの左メニュー、公開サイトマップ、ブラウザゲーム一覧・詳細
- 既存の作品データ、Firebase、コイン処理は変更しない

### 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- コード上でゲーム内の「こんにちは」がCanvas APIでのみ描画されることを確認する

### 懸念点・制約

- Canvasの文字フォント、高DPI、レスポンシブ表示の視覚確認はブラウザ起動許可がないため未実施とする
- コイン購入・消費は今回の描画規格検証に含めず、別作業でサーバー認可と取引履歴を実装する

## 2026年12月6日 スマートフォン向け雪夜のブロック崩し

### 対応する仕様

- `sample/assets/`のドット素材を使い、縦長Canvasで操作できるブロック崩しをブラウザゲーム一覧へ追加する
- ブロック耐久値、強化ボール、貫通、矩形ボス、プレイヤーHP、ミス後の再射出を実装する
- スマートフォンではタッチ開始後のポインター移動差分だけをバーへ加算し、PCではマウス位置へバー中心を完全同期する。無効領域では更新しない
- 共通ゲーム描画コンテナの右上に拡大ボタンを設け、同じCanvasを再マウントせず全画面モーダルへ切り替える
- 全画面モーダル中の閉じるボタンはサイト右上の固定操作と重ならない左上へ移し、初回はCanvasのクリックまたはタップまで開始待ちにする
- Canvasは`100dvh`から上下の余白を引いた高さを上限にし、アスペクト比から幅を逆算してブラウザ内へ上下を収める
- 下側3分の1制限を廃止し、Canvas外、生存中ブロック、ボスとの重なりだけを追従不可とする
- HUDにプレイヤーHP数値を表示し、ミスごとに1減らして0をゲームオーバーとする
- バーの打ち返し間ごとにボス命中回数を管理し、5回目で通常1.5倍速度の赤い下向き反撃球へ変化させる
- 反撃球はブロック衝突処理をスキップし、次のバー打ち返しで解除する
- 通常ボールの基礎速度を毎秒420論理pxへ上げ、ボス反撃速度を1.5倍の毎秒630論理pxへ連動させる
- バーは水平カプセル形状で衝突法線を計算し、上面、丸い端、側面ごとの反射方向を保つ
- ボール方向へのバー前進成分が閾値以上の場合は、命中位置にかかわらずバーの移動方向へ射出する
- 強化球への切り替えはバー中央から左右3論理px以内への命中だけで行い、押し出し操作の有無とは分離する
- バーを112×20論理pxへ縮小し、描画とカプセル当たり判定を同じ寸法に保つ
- カプセルの下側からの衝突は位置でも背面判定し、法線角度、中央強化、バー移動方向にかかわらず下向き成分を上向きへ反転してバー前方へ返す
- 同一接触中のバー再衝突をロックし、ボールがバー判定から離れた後に次の衝突を許可する
- 有効な高速移動の各軌跡を短い間隔で分割し、通常の毎フレーム衝突に加えてスイープ衝突を検査する

### 実装方針

- 論理解像度は540×800とし、共通`FixedGameCanvas`を連続描画とPointer Eventsに対応させる
- ゲーム状態はReactの毎フレーム更新を避け、ref上の状態を`requestAnimationFrame`で更新・描画する
- ブロックへのダメージと強化終了判定は副作用のない共通ロジックに分離する
- 画像は最近傍補間で個別に拡大し、背景グラデーション、粉雪、ヒビ、ボス矩形、強化ボールの金色光はコードで描画する

### 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — ゲームルール、操作、素材拡大方針を明文化するため
- `data/browserGames.ts`, `components/games/BrowserGameRenderer.tsx` — 一覧データとゲームの描画先を追加するため
- `components/games/FixedGameCanvas.tsx`, `components/games/SnowBreakoutGame.tsx` — 共通Canvasのアニメーション・入力対応とゲーム本体を実装するため
- `lib/games/snowBreakout.ts` — 強化、ダメージ、バー移動の共通ロジックを分離するため
- `sample/assets/ball*.png`, `sample/assets/block_*.png`, `sample/assets/heart.png`, `sample/assets/hud_plate.png`, `sample/assets/paddle*.png` — ゲーム描画用の既存素材をバンドルするため

### 影響範囲

- ブラウザゲーム一覧、`/games/snow-breakout`、共通Canvasコンポーネント
- 既存のテストゲームは同じ共通Canvasで引き続き表示する
- Firebase、コイン、アカウントデータは変更しない

### 検証方法

- `tests/games/snow-breakout.test.mjs`でダメージ、強化、HP、ボス反撃、バー移動、矩形・カプセル衝突判定を確認する
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- ブラウザでのタッチ操作、ドット拡大、衝突、演出は許可後に手動確認する

### 懸念点・制約

- ボスは仮の矩形で、`character.png`の描画と画像に合わせた当たり判定は今回対象外とする
- スマートフォン実機とブラウザの視覚確認は、ブラウザ使用許可がない間は未実施とする

## 2026年12月7日 ブラウザゲームのTop導線と専用アイコン

### 対応する仕様

- サークルTopにブラウザゲーム一覧を追加する
- ブラウザゲームに`/icons/default/game.png`を使用する

### 実装方針

- 左メニューのブラウザゲームアイコンを`game.png`へ変更する
- 既存の`browserGames`データを再利用し、Topの作品とグッズの間にゲームのタイル一覧を表示する
- ゲームのTop用サムネイルに`game.png`を使用し、各個別ページへリンクする

### 変更予定のファイルと理由

- `SPEC.md` — Topの表示順とブラウザゲームのアイコン指定を更新する
- `components/layout/Sidebar.tsx` — 左メニューのアイコンを変更する
- `components/sections/CircleLatestSections.tsx` — Topにブラウザゲームセクションを追加する
- `components/sections/CircleLatestList.tsx` — ゲームアイコンのドット表示を保持する

### 影響範囲

- サークルTopの表示順とゲーム個別ページへの導線
- サークル共通の左メニュー

### 検証方法

- lint、TypeScript型チェック、production buildを実行する
- ブラウザ確認はユーザーの許可が得られた場合のみ行う

### 懸念点・制約

- ブラウザゲームに個別のサムネイル定義がないため、現時点では共通の`game.png`を使用する

## 2026年12月7日 サンタ・クレースの挑戦 チュートリアル1

### 対応する仕様

- 既存の`snow-breakout`の基本ルールと操作を維持し、公開タイトルを「サンタ・クレースの挑戦」へ変更する
- `sample/assets/`のゲーム素材を公開用ディレクトリへコピーし、ゲーム本体の参照先を切り替える
- 開始操作後に2つの台詞を間を空けて表示し、会話完了後に従来の3秒カウントダウンへ移る
- 画面上部のボス表示を`character.png`に変更し、上下に小さく浮遊させる
- チュートリアル1ではブロックを初期配置せず、キャラクターを大きめに表示して頭の上部をHUDバーの背面に少し入れる。後続チュートリアルのブロックのヒビは`block_crack.png`で描画する
- 3つ目の台詞後、参照HTMLの攻撃予告と同じ発光・拡大・フェードの考え方で、各出現位置に水色の十字光をCanvas描画する
- 予告光完了後にピンクブロック5個を横一列で作成し、3秒カウントダウン後に既存のハートボールを射出する
- 通常の全ブロック破壊では「うまいうまい！」、ボス15回命中では「痛いって〜！」を表示してからチュートリアル2状態へ遷移する
- チュートリアル1のボスHPは非表示とし、ボス命中でHPを減らさない。5回目の命中で「ブロックを壊してね？」を表示し、15回目の命中で残りブロックを破壊する
- チュートリアル名は画面へ表示せず、チュートリアル1のボス命中時は接触位置から速度を維持した下向き反射に固定する。ブロック出現光は短時間へ変更する
- 開始前のキャラクターを非表示にし、開始後に上方からease-out移動とフェードで入場させる。ピンクブロックは通常ボール1発で破壊可能にする
- キャラクター入場中は導入台詞を開始せず、定位置到達後に会話タイムラインを開始する。吹き出し外枠は金色へ統一する
- Canvas内の`shadowBlur`、影素材、ぼかしを含むボール発光・尾素材は使用せず、赤・黄・水色の演出は直接塗る図形で表現する
- ハートボールを約2倍へ拡大し、チュートリアル2では現在位置を始点とする揺れ付き補間移動でキャラクター左へ退避する
- チュートリアル2では大きめの敵2体をease-out移動とフェードで上方から出現させ、各射撃タイミングで角度を分けた白弾2発を同時生成する
- 敵の白い魔法弾を別の弾状態として管理し、バー反射では通常ボールと同じ押し出し計算を再利用するが、中央強化は常に無効にする
- 反射済み白弾と敵の衝突、敵の揺れ落下フェード、全滅後のチュートリアル3遷移を追加する
- チュートリアル3は導入会話、プレゼント箱2個の6秒間反射、成功会話、ハートボール返却、非攻撃状態の敵再登場、送別会話、キャラクターの上方フェード退場に分割する。再登場した敵は定位置に残す
- プレゼント箱はキャラクター付近から550ms差で1個ずつ、通常ボールより遅い浅い下向き角度で左右反対へ発射する。左右どちらかの壁へ当たるまでバー反射を無効にし、その後は左右・上端・バーで反射させる。下へ落ちた箱だけHPを1減らして再発射し、6秒後は2個を短時間フェードアウトさせる
- 上部HUDバーは画像参照を外し、Canvasで金色の外枠と左右が丸い濃紺の長方形を描画する
- チュートリアル完了後に3秒カウントダウンと60秒の道中フェーズを追加する。敵は最初の2体を含む24体に固定し、追加敵を開始1.5秒後から序盤3.4秒、終盤1.6秒の連続した間隔で出現させる。道中ブロックは削除する
- 道中の敵は8秒間ゆっくり下降しながら6秒後からフェードし、攻撃時の特殊攻撃率を進行率に応じて30%から80%まで上げる
- 2個のプレゼントは550ms差で必ず左右反対へ発射する。道中の敵2種はチュートリアルと同じ80px四方へ揃え、約1.25秒間隔で繰り返し攻撃させる
- 道中の敵は出現直後に必ず通常の白い魔法弾を撃たせる。特殊攻撃は出現時だけで固定せず、ジンジャーブレッドは5秒、ストッキングは7秒ごとの発火タイミングで毎回抽選し、成功時は青い予告後に白弾と同時発射する。ハートボールの落下時は敵・弾・タイマーを止め、参照HTMLと同じ再発射表示と3秒カウントダウンを挟む
- ボス会話とハートボール取り上げ中も既存の敵・弾・攻撃タイマーは更新し、取り上げ対象のハートボールだけを停止する
- ボス戦の召喚敵も同じ再使用間隔を使い、ジンジャーブレッドは100%、ストッキングは50%で出現時特殊攻撃を選ぶ。`character.png`は320px四方へ拡大し、雑魚敵へのハートボール命中時は30%で下向き固定反射へ切り替える
- Canvas外側下部にボス導入から状態を初期化して開始できるデバッグボタンを追加する
- 第2段階の天候演出を、背景雪と同じ円形の粉雪を大型化して全面へ降らせる12秒演出へ変更する
- 音符はボス位置からランダムな下方向へ出し、左右に大きく湾曲する軌道で飛ばす。踊りは音符と分離して12秒かけてバーを一定方向へ一周させる。つららは9秒間隔とし、音符・踊りとは同時発動させない
- プレゼントは発生元を問わずバー返球前のブロック・キャラクター衝突を無効にし、返球後はブロックに1ダメージを与えて反射させる。ボス第1段階はプレイヤー側の現在位置から開始し、第2・第3段階はチュートリアル2の浮遊取り上げを共通化する
- 第3段階のダメージ反撃も同じ取り上げ処理を使い、1.7倍速の投げ返し時だけ強化ボールと同寸法のオーラを赤系で描画する
- ボス行動を指示の記載順に状態遷移させ、第2段階はブロック出現後にプレゼント台詞と間隔を挟み、ハートボールを保持したままプレゼント攻撃を行う。攻撃終了後に返球してから、召喚再開・待機→粉雪→音符の順で進める
- 第3段階は障壁が残る間は3方向つらら→踊り→上方のランダム位置から真下へ落とすつららの順で循環する。障壁解除時は旧攻撃をフェードし、重いプレゼントを1回行った後だけ粉雪・音符・重いプレゼントをランダムかつ排他的に繰り返す
- 線状の風雪描画を削除し、大粒の円形粉雪を画面全体のセルに分散させる。音符はボスからランダムな下方向へ発射し、左右に大きく湾曲する軌道へ変更する
- 麻痺中の黄色演出は直線ストロークを廃止し、バー周囲へ小さな黄・橙の矩形を配置するドット絵風の雷へ変更する
- 重いプレゼントは一定重力と固定の初速スカラーを使い、バー反射では方向だけを変化させる。横方向が強い場合は上昇高度を低くし、同一方向なら同一軌道となるようにする。12秒終了後または1個落下時は500msのフェード完了を待ってから配列を破棄し、プレゼント中はボスつららを停止する
- ボスの台詞付き行動は台詞終了後に650msの無表示時間を挟んで発動し、フェーズ切替時は既存の弾・音符・プレゼントを500msフェードさせてから削除する
- ボス投射中のハートボールへ所有者ロックを付け、バー反射まではボス・ブロック・障壁・雑魚敵を貫通させる。バー反射成立時だけロックを解除して通常判定へ戻す
- 障壁内または障壁より上へ入ったボールも回収対象にし、障壁の下側へ強制配置して下向きに返す。バーで返すまではボス投射ボールと同じ衝突無効状態を再利用する
- チュートリアルとボス戦のプレゼントは、1個でも落下したらHPを1減らして被弾演出を出し、ボールも箱も再射出せずパート全体をフェード終了させる
- 吹き出しの各行をCanvasで実測し、内枠幅を超える場合のみフォントサイズを1pxずつ縮小する
- 短間隔の2連続ボス命中は、取り上げ式の投げ返しと別の即時反射関数で処理する。通常の1.18倍速の赤ボールをランダムな斜め下へ出し、バー反射まで衝突判定を無効にする
- ボスHP充填後に3秒の専用カウントダウン状態を追加し、全画面の半透明暗転上で数字を中央表示する。他のカウントダウンも同じ中央表示に統一する
- ボス開始をブロック出現専用状態とカウントダウン状態へ分割し、フェーズ1ブロックの出現演出完了後に3秒カウントダウン、終了後に射出する
- チュートリアル1のボス反射も共通所有状態へ統合し、バー返球まで再衝突を無効化して1接触が15回分加算されるループを防ぐ
- ブロックが1個でも生存中は配置全体の最下端、全破壊後はボス下端をバーの最小Y座標にする。生成時に境界より上なら即時退避し、ポインター・タッチ操作にも同じ共通境界計算を適用する
- 共通所有状態へ反射地点＋150pxのパドル解禁Y座標を持たせ、到達前はパドル衝突を無効化すると同時にバーも解禁線より上へ移動できないようにする
- フェーズ2はプレゼント攻撃終了時刻でボールを投射する。フェーズ3は初回の踊り攻撃開始で通常返球し、障壁解除後の重いプレゼントでは攻撃終了時に再度返球する
- プレゼントは500msの個別フェードイン、粉雪は500msの全体フェードインを追加する。粉雪は14列×18行に増量し、半径を背景雪より少し大きい2.2〜3.4pxにする
- 通常のボス命中も確率分岐なしで毎回ランダムな斜め下へ通常速度で反射し、2.5秒以内の2連続時のみ専用の高速赤反射で上書きする。ボス投射・通常反射・赤反射・障壁返球は同じ所有状態設定関数を使い、バー反射時に同じ解除関数で攻撃判定を戻す
- フェーズ2の白い円形ガードとそのダメージ抑止を削除する。ジンジャーブレッドの雪結晶はバー狙いから360度のランダム発射へ変更する
- 打ち返した小型魔法弾を黄色で描画し、星以外のブロックへ0.5ダメージを与えて反射させる
- 「あなたも踊ろう♪」の攻撃開始時に残存つららを除去し、攻撃中の新規発射も禁止する。後続指示により横幅投影方式は撤回し、バーを画面平面上で回転させる初期方式へ戻す
- 粉雪をボスつららを含む他技と排他にし、最終フェーズの固定導入が終わるまでランダム技選択を開始しない
- 障壁中央素材を画面中央へ固定し、重いプレゼントへ最低上向き速度を保証する。反射弾は命中後も反射継続、星ブロックは通常攻撃累積10で紫へ変化、全ブロック被弾に横揺れを付ける
- ブロックは破壊時も消失直前まで横揺れを表示する。すべてのプレゼント攻撃でハートボールを取り上げ、攻撃終了後に返球する。プレゼントは強化なしの通常ハート相当でブロックを削る
- 音符麻痺を0.3秒に短縮し、踊り攻撃はバーを画面平面上で回転させて反射方向も回転角に従わせる初期方式へ戻す
- プレゼントはバー返球前を衝突無効状態とし、ブロック内の反射ループを防ぐ。重いプレゼントは1秒差で順番に落とす
- 黄色い小型反射弾は壁・ブロック反射後もバーで再反射可能にし、友好弾状態を維持する
- フェーズ3を障壁中の3方向つらら→踊り→上方つらら循環と、障壁解除後の固定技循環に分離する。HP15%以下の投げ返しは廃止し、台詞後に障壁高の紫ブロック3個を1ブロック間隔で循環させ、左の画面外から徐々に現れるよう周回させる
- 重力値はプレゼントの型にだけ必須で持たせ、通常弾・反射弾の更新経路から重力計算を分離する
- 第2段階のプレゼント攻撃へ移る際は既存の敵本体の座標・HP・タイマーを保持するが、反射弾を含むすべての攻撃オブジェクトはフェーズ切り替え時にリセットする
- 第2段階へ保持する敵は初回出現と初回攻撃が完了した個体だけに絞り、出現途中・初回攻撃前の個体が次フェーズ冒頭へ持ち越されないようにする
- 弾更新ループ中にフェーズが切り替わった場合はリセット世代を更新し、切り替え前の作業配列で黄色反射弾を復元しない。ボス戦開始時とボスフェーズ切り替え時はバーを現在位置から画面下中央の初期位置へ自動補間し、移動中の操作と打撃速度を無効にする
- 回転バーの強化判定はローカル上面中央を使い、中央範囲を左右5pxへ緩和する
- つららとハートボール・白弾・黄色反射弾の間の押し出し処理を削除する
- ボスダメージを通常ハート1、黄色反射弾0.5、強化ハート2へ統一する
- 回転バーはボールをバーのローカル座標へ逆回転して衝突判定し、接触面の法線だけをグローバル座標へ戻して反射する
- ミスカウントダウン中はゲームプレイ時間と描画時刻を停止し、再開時に敵・弾・スキルの全タイマーを停止時間分ずらして同じ位置から続行する
- ボス所有状態のボールはバー返球成立時に通常速度へ正規化し、1.7倍の愛反撃と1.18倍の連続ヒット反射の加速をその場で解除する
- 反射弾のダメージは対象別に直書きせず、各対象への通常ハートボールダメージの1/2を返す共通関数を使う
- ゲームオーバー画面下部へリトライボタンを追加し、HP回復と3秒カウントダウン後に道中・ボスの直前状態へ復帰する
- ジンジャーブレッドの大きな回転雪結晶は1秒鈍足、HP2のストッキングが360度を3等分して放つ巨大つららは1秒停止を与える。つららは画像下側を進行方向へ向け、ハートボールに当たっても消さない
- 敵被弾時は点滅と横揺れ、プレイヤー被弾時は参照HTMLと同じ赤い全面フラッシュ・太枠・バー点滅を表示する。鈍足中はバーの青色をフェード点滅させて青い外周グラデーションを表示し、停止中は青い全画面表示を追加する
- 鈍足中はマウスの絶対位置へも瞬間移動せず、最大180px/秒で追従させる。バーの移動禁止対象はボスとブロックに限定し、敵はすり抜け可能にする
- 上部HUDは道中中だけ60秒で左から埋まる進行バーと残り秒数へ切り替える
- `background.png`自体は描画せず、既存グラデーションを同素材に近い青紫系へ変更する。チュートリアル完了後は粉雪の下降速度を1.5秒かけ、序盤は緩やかで後半ほど大きく加速して通常の6倍まで上げる。強化ボールの黄色オーラは輪郭付近まで縮小する

### 実装方針

- 会話はCanvas内の状態遷移として追加し、HTML要素は重ねない
- 台詞表示と無表示の時間判定は共通ロジックへ分離し、境界値をテストする
- 会話フェーズではボールをバー上に待機させるが、既存のPointer Eventsによるバー操作は維持する

### 変更予定のファイルと理由

- `public/game-assets/santa-claus-challenge/*.png` — 公開用ゲーム素材をサンプルから分離するため
- `components/games/SnowBreakoutGame.tsx` — 素材参照、会話状態、キャラクターと吹き出しの描画を実装するため
- `lib/games/snowBreakout.ts`, `tests/games/snow-breakout.test.mjs` — 会話タイムラインと再発防止テストを追加するため
- `data/browserGames.ts`, `data/siteMap.ts` — 公開タイトルと導線の表記を揃えるため
- `SPEC.md`, `plan.md` — チュートリアル1の正式仕様と実装方針を記録するため

### 影響範囲

- `/games/snow-breakout`、ゲーム一覧、Topのゲーム導線、サイトマップ
- ブロック、ボール、バー、ボスの当たり判定とリトライの既存動作

### 検証方法

- `node --experimental-strip-types --test tests/games/snow-breakout.test.mjs`
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 素材参照とCanvas内の描画順、会話中の入力経路をコード上で確認する

### 懸念点・制約

- チュートリアル完了後の本編ゲーム内容は今回の対象外とする
- ブラウザでの視覚・操作確認は利用許可が得られない間は未実施とする

---

# LAN端末からのFirebase Emulator接続

## 対応する仕様

- Firebase未作成でもLocal Emulator SuiteでAuthentication、Firestore、Storageを確認できるようにする
- LAN内の端末から開発サーバーにアクセスした場合も同じEmulatorへ接続する

## 実装方針

- クライアントのEmulator接続先は環境変数を優先し、未設定時は閲覧中ページのホスト名を使用する
- Auth、Firestore、Storage EmulatorはLANから到達可能なアドレスで待ち受ける
- サーバー側のAdmin SDKは従来どおりループバック経由で接続する

## 変更予定のファイルと理由

- `lib/firebase/client.ts` — ブラウザから到達可能なEmulator接続先を選ぶため
- `firebase.json` — EmulatorをLAN向けに待ち受けるため
- `.env.example` — Emulator接続先の上書き方法を示すため

## 影響範囲

- 開発環境のFirebase Authentication、Firestore、Storage接続
- 本番Firebase接続とゲーム本体の処理は変更しない

## 検証方法

- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- Emulator再起動後の待受アドレスを確認する

## 懸念点・制約

- Emulatorのポートは同一LANから到達可能になるため、信頼できる開発用ネットワークだけで使用する
- 内蔵ブラウザでの確認は事前許可がないため実施しない
# 道中開始時の敵引き継ぎ・フェーズ3出現順の修正

## 対応する仕様

- チュートリアル終了時の左右のジンジャーブレッド2体は、消失モーションを挟まず道中の先頭2体として引き継ぐ
- フェーズ3はブロック、障壁を順番に出現させ、両方の出現演出完了後にハートボールを返す

## 実装方針

- 道中カウントダウン開始時にチュートリアル敵の座標を道中敵へ移管し、重複描画していた旧敵を状態から外す
- フェーズ3の開始判定をブロック出現中、障壁開始、障壁出現中、返球可能の4段階で判定する

## 変更予定のファイルと理由

- `components/games/SnowBreakoutGame.tsx` — 敵状態の引き継ぎとフェーズ3の逐次状態遷移を修正する
- `lib/games/snowBreakout.ts` — フェーズ3の出現順判定を共通化する
- `tests/games/snow-breakout.test.mjs` — 出現順の境界値テストを追加する
- `SPEC.md`, `plan.md` — 正式仕様と検証方針を記録する

## 影響範囲

- チュートリアル3終了から道中開始までの敵表示
- ボスフェーズ3導入時のブロック、障壁、返球、最初のつらら攻撃の開始時刻

## 検証方法

- `node --test tests/games/snow-breakout.test.mjs`
- `npm run lint`
- `npx tsc --noEmit --incremental false`
- `npm run build`
- 対象状態遷移と描画条件のコード確認

## 懸念点・制約

- 道中開始時の敵は見た目を維持したまま内部型だけを切り替える

---
# サンタ・クレースの挑戦：ハードモード

## 追加修正

- 青いプレゼントはバー命中時に0.5秒凍結させ、返球・加点せずその場で消す
- 障壁破壊時は共通のボール取り上げ処理で台詞中に保持し、返球後に怒りレーザーを始める
- 怒りレーザーは当初の斜め交差の形で発射し、バー位置の交点を支点に約1.2秒で40度右回転、2回目は逆回転させる。バー自体は回さない
- ハード撃破時は「強すぎる〜！」の表示後に0.8秒かけて傾いたボス画像を正面へ回転させ、戻り切ってから次の台詞と通常表情を表示する
- 障壁破壊後のすべてのレーザーを通常の2倍、中央の縦レーザーを通常の4倍にする
- 障壁破壊後の中央の縦レーザーは発射後2秒表示し、最後の0.5秒で細くして消す
- 第3段階の反復レーザーはボスからの3発後、バーの左右を挟む縦2本を同時に発射する
- 障壁中の「粉雪+上方つらら」を「雪の結晶+上方つらら」に変更し、結晶の既存攻撃処理を使う
- 第3段階の各プレゼントは独立に約1/3の確率で青くし、青い箱の返球時は0.5秒凍結、落下時は無傷で攻撃を続ける
- 通常・ハード共通のつららによる凍結も0.5秒とし、鈍足1秒とは別の定数で管理する
- ハードのプレゼントは12秒に9発とし、第3段階の青い箱は専用画像を使う
- ハードのレーザーを1秒の非接触予告、画面下端まで伸びるバー幅のビーム、0.5秒の細まり消失、命中鈍足に変更する
- レーザー攻撃の開始時に一度だけボスへ青い十字光と円形の波形を描く
- 第3段階は障壁中と破壊後で攻撃循環を分け、破壊時に怒り台詞、交差レーザーの40度ずつの正逆回転、中央の4倍幅レーザーを順に入れる
- ミス後と有料リトライ後のカウントダウン中も、通常・ハード共通のマウス追従を有効にする。敵や弾の停止は維持する
- ボスのフェーズ移行時にバー回転状態を解除し、通常・ハードとも次フェーズへ持ち越さない
- ハードのボス開始入口を追加し、ハード設定のままボス導入へ進める
- ボス戦のプレゼントは両モードともボス画像内の投射位置から出し、チュートリアルの出現位置は維持する
- ハードのプレゼントは第2・第3段階とも約1.33秒間隔で12秒間に9個投げる
- 道中ストッキングの下向き3方向はハードだけに適用し、通常道中とボス戦は元の360度3方向を維持する
- 投射物の上側許容範囲もハードの上方落下つららだけに適用し、通常モードの判定を維持する
- ハードの上方つららは12秒の発射後に残弾がすべて消えるまで次の技を待つ。プレゼントは毎回ランダムな下向き角度、雪結晶の発射間隔は1秒にする
- ハードの上方つららは発射後に各個体を加速し、通常の5秒ではなく12秒継続する。命中時は当たった弾だけを消す
- フェーズ2のプレゼント循環時も同じ台詞を表示し、落下時は攻撃全体をフェード終了して次へ進める
- ハード道中の特殊攻撃はジンジャーブレッドのみ全抽選で100%にし、ストッキングは通常の進行率連動を使う
- ハードのプレゼントは返球後220ms移動してからフェードを始める。雪結晶は横位置だけランダムにし、5回の出現で画面幅全体を使う
- ハード道中のカウントダウン中は敵を置かず、終了直後に最初の敵を召喚する
- ハードの上方落下つららが出現前に更新対象から外れないよう、この弾だけに上側許容範囲を設ける
- 第1段階の初手は共通のボス発射3方向攻撃を使い、第2・第3段階の「つらら攻撃」は上方落下にする
- ハード第1段階のバー回転にも共通の十字光と波動を表示し、演出後に12秒間回転させる

## 対応する仕様

- ボスから挑戦の下にハードモード入口を設け、道中から始める
- 道中の特殊弾、ボスの三段階のブロック・障壁・攻撃順・台詞・撃破演出をハード用にする
- ボスのHP閾値とフェーズ遷移は共通処理を使う
- ランキングは通常モードと分離する

## 実装方針

- ゲーム状態にモードを保持し、既存の道中開始処理とボスのフェーズ切替を利用する
- 攻撃の順序はハード用のスキル循環として定義する。既存攻撃は再利用し、レーザーと青いプレゼントのみ追加する
- レーザーは sample/game の予告・発射を既存Canvas方式で表現し、命中時は鈍足にする

## 変更予定のファイルと理由

- `SPEC.md`, `plan.md` — ハードモードの仕様と作業方針
- `app/games/[id]/page.tsx`, `app/games/[id]/play/page.tsx`, `components/games/BrowserGameRenderer.tsx` — 入口とモード伝達
- `lib/games/snowBreakout.ts`, `lib/games/rankings.ts` — 配置・循環・ランキング識別
- `components/games/SnowBreakoutGame.tsx`, `components/games/SnowBreakoutRankingDialog.tsx` — ハード用行動・描画とランキング表示先
- `tests/games/*.test.mjs` — 開始経路、配置、循環を検証

## 影響範囲

- ゲームの開始、道中、ボス戦、クリア画面、ランキング登録
- 通常モードの攻撃順は維持する

## 検証方法

- 関連・全体テスト、型チェック、lint、production build
- ブラウザ手動確認は利用許可が得られた場合のみ実施する

## 懸念点・制約

- 仕様にない数値は既存攻撃の速度・当たり判定に合わせる
- ブラウザの手動確認は事前許可が必要

---
# サンタ・クレースの挑戦：ポーズ表記とハード第3段階の攻撃

- 対応する仕様：`SPEC.md` のポーズ表示、ハード第3段階の障壁中と破壊後の攻撃循環。
- 実装方針：中央の表記を `PAUSE` に修正する。結晶と上方つららの複合技を粉雪と上方つららに変更し、第2段階の結晶攻撃は維持する。
- 変更予定ファイル：`SPEC.md`（正式仕様）、`plan.md`（方針）、`lib/games/snowBreakout.ts`（技の遷移）、`components/games/SnowBreakoutGame.tsx`（技の描画と発射条件）、`tests/games/snow-breakout.test.mjs`（遷移テスト）。
- 影響範囲：ポーズ画面とハード第3段階の障壁中・破壊後。通常モードとハード第2段階の技は維持する。
- 検証方法：関連テスト、全体テスト、lint、型チェック、本番ビルド、差分確認。ブラウザでの手動確認は事前許可が必要。
- 懸念点・制約：`AGENTS.md` の規定により、許可なしでブラウザ確認は行えない。

---

# サンタ・クレースの挑戦：交差レーザーと雪結晶の間隔

- 対応する仕様：`SPEC.md` のハード第2段階の雪結晶、障壁破壊後の交差レーザー。
- 実装方針：交差レーザーは2回の発射と表示時間を維持して回転だけを廃止する。雪結晶は出現間隔を1.5秒に延ばし、蛇行幅を縮めて互いの距離を保つ。
- 変更予定ファイル：`SPEC.md`（正式仕様）、`plan.md`（方針）、`lib/games/snowBreakout.ts`（不要な回転関数の削除と結晶間隔）、`components/games/SnowBreakoutGame.tsx`（発射、更新、描画）、`tests/games/snow-breakout.test.mjs`（回帰テスト）。
- 影響範囲：ハード第2段階の雪結晶と、ハード第3段階で障壁を破壊した直後のレーザー。通常モードと他のレーザーは維持する。
- 検証方法：関連・全体テスト、lint、型チェック、production build、差分確認。
- 懸念点・制約：ブラウザ確認は `AGENTS.md` により事前許可が必要。

---

# サンタ・クレースの挑戦：ボス戦の雑魚召喚を魔法弾に変更

- 対応する仕様：`SPEC.md` の通常・ハード共通のボス戦、フェーズ切り替え、会話中の発射条件。
- 実装方針：ボス戦の雑魚召喚を廃止し、ボスからバー方向へ広がる白い魔法弾3発を3.6秒間隔で発射する。開始から最初の発射は0.9秒待つ。会話中、技の開始待ち、フェーズ切り替え中、技の待機状態では新規発射しない。既存弾の反射とフェード処理は再利用する。
- 変更予定ファイル：`SPEC.md`（正式仕様）、`plan.md`（方針）、`lib/games/snowBreakout.ts`（発射条件と3方向速度）、`components/games/SnowBreakoutGame.tsx`（ボスの発射と召喚廃止）、`tests/games/snow-breakout.test.mjs`（発射条件と方向のテスト）。
- 影響範囲：両モードのボス戦全段階とフェーズ移行時の弾。道中、チュートリアル、既存のボス技は維持する。
- 検証方法：関連・全体テスト、lint、型チェック、production build、差分確認。
- 懸念点・制約：ブラウザ確認は `AGENTS.md` により事前許可が必要。

---

# サンタ・クレースの挑戦：終盤レーザーと通常フェーズ2の待機

- 対応する仕様：`SPEC.md` のハード障壁破壊後レーザー、通常フェーズ2のプレゼント後の攻撃順。
- 実装方針：交差レーザー2回の追加保持をやめ、通常レーザーと同じ0.5秒で細くして消す。最後の縦レーザーは表示を2秒から1.5秒に短縮する。通常フェーズ2はプレゼント後の12秒待機技を省き、直ちに粉雪のセリフへ進める。
- 変更予定ファイル：`SPEC.md`（正式仕様）、`plan.md`（方針）、`components/games/SnowBreakoutGame.tsx`（レーザーの時間）、`lib/games/snowBreakout.ts`（技順）、`tests/games/snow-breakout.test.mjs`（時間と技順のテスト）。
- 影響範囲：ハード障壁破壊後の導入レーザーと通常フェーズ2のプレゼント後。その他のレーザーと技順は維持する。
- 検証方法：関連・全体テスト、lint、型チェック、production build、差分確認。
- 懸念点・制約：ブラウザ確認は `AGENTS.md` により事前許可が必要。

---

# サンタ・クレースの挑戦：通常フェーズ1の雪結晶と操作選択

- 対応する仕様：`SPEC.md` の通常フェーズ1攻撃、ゲーム開始時の操作選択、ポーズ中の操作変更。
- 実装方針：通常フェーズ1のボス射撃を魔法弾3発とバーを狙う雪結晶1発の交互発射にする。同時発射せず、他の段階は既存の魔法弾を維持する。開始画面から全員が操作方法を選べるようにし、クリア時の操作解放表示と保存処理をなくす。ポーズ画面の選択状態は再開時だけ操作へ反映する。
- 変更予定ファイル：`SPEC.md`（正式仕様）、`plan.md`（方針）、`lib/games/snowBreakout.ts`（攻撃順と不要な解放データ）、`components/games/SnowBreakoutGame.tsx`（攻撃・開始選択・ポーズUI）、`components/auth/FirebaseAuthProvider.tsx`（不要な解放API）、関連テスト。
- 影響範囲：通常フェーズ1の射撃、全モードの開始・ポーズ操作、旧操作解放フロー。既存アカウントの保存済み項目とFirestoreルールは互換性のため維持する。
- 検証方法：関連・全体テスト、lint、型チェック、production build、差分確認。ブラウザ確認は事前許可が必要。
- 懸念点・制約：既存の解放データは新しい操作選択では参照しない。

---

# ボス撃破演出とクリア後の戻り先

## 対応する仕様
- `SPEC.md`のボス撃破演出とクリア後のランキング導線

## 実装方針
- 通常モードの最初の撃破台詞後に800msの復帰段階を追加し、角度と画像を戻してから最後の台詞を表示する。ハードの台詞順は維持する
- ランキング登録ダイアログを閉じた時と「登録しない」時は、未提出記録を片付けてゲーム紹介画面へ遷移する

## 変更予定のファイルと理由
- `SPEC.md`、`plan.md` — 演出順と遷移先を記録する
- `components/games/SnowBreakoutGame.tsx` — 撃破状態とクリア後の遷移を変更する
- `components/games/SnowBreakoutRankingDialog.tsx` — 登録後の閉じるボタンの文言を遷移先に合わせる
- `tests/games/snow-breakout.test.mjs`、`tests/games/public-games.test.mjs` — 演出と導線の回帰検証を更新する

## 影響範囲
- 通常モードの撃破演出、クリア画面とランキングダイアログ。ゲームオーバー後のリトライと紹介画面上のランキング閲覧は維持する

## 検証方法
- ゲームテスト、lint、型チェック、production buildを実行する。ブラウザ確認は許可がある場合に行う

## 懸念点・制約
- ランキング登録の成功表示はダイアログ内に残し、閉じた時点で紹介画面へ戻る

---

# ハードの上方つららと挟みレーザー

## 対応する仕様
- `SPEC.md` のハード第2・第3段階の上方落下つららと、最終レーザー波の左右挟み攻撃

## 実装方針
- ハードの上方つららをHUD直下に表示し、各個体の出現後1.2秒は30論理px/秒で下降させ、その後は遅い段階の終了時を起点に既存の加速速度を適用する
- `laser-flank` の最終波はバー中心から左右へバー幅だけ離して配置し、画面端では中心を20論理px内側に収める

## 変更予定のファイルと理由
- `SPEC.md`、`plan.md` — 攻撃挙動を記録する
- `lib/games/snowBreakout.ts` — 速度とレーザー位置の計算を追加する
- `components/games/SnowBreakoutGame.tsx` — つらら出現位置と更新速度、レーザー発射位置を変更する
- `tests/games/snow-breakout.test.mjs` — 速度の切替とレーザー位置を検証する

## 影響範囲
- ハード第2・第3段階の上方落下つららと最終挟みレーザー。通常モードのつららや他のレーザーには適用しない

## 検証方法
- ゲームテスト、lint、型チェック、production build、差分確認を実行する。ブラウザ確認は許可がある場合に行う

## 懸念点・制約
- つららの遅い段階により、12秒の発射終了後に残弾を待つ時間が延びる

---

# 上方つららの見え方と最後の太いレーザー

## 対応する仕様
- `SPEC.md` のハード上方つららと障壁破壊後の怒りレーザー

## 実装方針
- 上方つららの出現位置を画面外へ上げ、1.2秒の低速下降中は画像上端が画面外に留まるようにする
- 最後の太い縦レーザーの保持時間を除き、先行する交差レーザーと同じ0.5秒で細くして消す

## 変更予定のファイルと理由
- `SPEC.md`、`plan.md` — 演出と消失時間を明記する
- `components/games/SnowBreakoutGame.tsx` — つらら出現位置とレーザー寿命を修正する
- `lib/games/snowBreakout.ts` — 不要になったレーザー保持時間の計算を削除する
- `tests/games/snow-breakout.test.mjs`、`tests/games/public-games.test.mjs` — 時間と出現位置の検証を更新する

## 影響範囲
- ハード上方つららと怒り攻撃の最後の縦レーザー。通常モードのつららと他のレーザーは変更しない

## 検証方法
- ゲームテスト、lint、型チェック、production build、差分確認を行う。ブラウザ確認は許可がある場合に行う

## 懸念点・制約
- 低速段階の見え方はブラウザ許可がないため実画面では確認できない

---

# 通常・ハードの音符密度と速度

## 対応する仕様
- `SPEC.md` のボス音符攻撃の発射間隔と移動速度

## 実装方針
- 音符発射間隔を通常・ハードとも1400msに揃える
- 音符の軌道時間を0.85倍にし、下方移動と横方向の波打ちを共に少し遅くする

## 変更予定のファイルと理由
- `SPEC.md`、`plan.md` — 攻撃頻度と速度を記録する
- `lib/games/snowBreakout.ts` — 発射間隔と軌道速度を定義する
- `components/games/SnowBreakoutGame.tsx` — 共通の発射間隔を使う
- `tests/games/snow-breakout.test.mjs` — 通常・ハードの間隔と速度を検証する

## 影響範囲
- 通常・ハードの音符攻撃。攻撃時間、音符の形、当たり判定、麻痺時間は変更しない

## 検証方法
- ゲームテスト、lint、型チェック、production build、差分確認を行う。ブラウザ確認は許可がある場合に行う

## 懸念点・制約
- ブラウザ利用には事前許可が必要なため、実画面の見え方は未確認

---

# HTTPローカルアクセス時のリトライID生成

## 対応する仕様
- `SPEC.md`のコイン消費を伴うリトライと、UUID v4形式の冪等キー

## 実装方針
- `crypto.randomUUID`が利用できる場合は既存の生成方法を使う
- 利用できない場合は`crypto.getRandomValues`の16バイトからRFC 4122のUUID v4を組み立てる
- 暗号学的乱数を利用できない場合はエラー文言を表示し、リトライ状態を保存・課金しない

## 変更予定のファイルと理由
- `lib/games/snowBreakout.ts` — 共通のUUID生成関数を追加する
- `components/games/SnowBreakoutGame.tsx` — リトライ準備で共通関数を使う
- `tests/games/snow-breakout.test.mjs` — `randomUUID`のない環境とUUID形式を検証する
- `SPEC.md`、`plan.md` — ローカルHTTPの要件と検証方針を記録する

## 影響範囲
- リトライID生成のみ。サーバーのUUID検証と課金の冪等性は維持する

## 検証方法
- ゲームテスト、lint、型チェック、production buildを実行する。ブラウザ確認は許可がある場合に行う

## 懸念点・制約
- 実際の172.16のHTTP画面はブラウザ利用の事前許可がないため未確認

---

# 音符攻撃の全フェーズ確認とハードの流れるブロック

## 対応する仕様
- `SPEC.md` の通常・ハード共通の音符攻撃、およびボスHP15%以下の流れるブロック

## 実装方針
- 音符生成条件を共通関数で表し、通常の第2・第3段階とハードの音符を出す技が同じ発射間隔・軌道を通ることをテストする
- HP15%以下の流れるブロック起動と更新にある通常モード限定を外し、ハードの障壁破壊後にも既存のブロック、台詞、衝突判定を使う

## 変更予定のファイルと理由
- `SPEC.md`、`plan.md` — モード共通の仕様を記録する
- `lib/games/snowBreakout.ts` — 音符生成条件の共通関数を追加する
- `components/games/SnowBreakoutGame.tsx` — 音符条件と流れるブロックのモード制限を変更する
- `tests/games/snow-breakout.test.mjs` — 全音符フェーズとハードのブロック条件を検証する

## 影響範囲
- 音符生成条件の可視化と、ハードの障壁破壊後HP15%以下。既存の通常モードの流れるブロック挙動は維持する

## 検証方法
- ゲームテスト、lint、型チェック、production build、差分確認。ブラウザ確認は許可がある場合に行う

## 懸念点・制約
- 最終フェーズの音符の見た目はブラウザ許可がないため実画面で確認できない

---

# 通常・ハードの音符間隔統一

## 対応する仕様
- `SPEC.md` の通常・ハードの音符攻撃間隔

## 実装方針
- 以前の通常700ms・ハード1400msという差をなくし、両モードを単一の1400ms定数で発射する
- 速度倍率0.85と音符の対象フェーズは維持する

## 変更予定のファイルと理由
- `lib/games/snowBreakout.ts` — 発射間隔を共通定数にする
- `components/games/SnowBreakoutGame.tsx` — 共通定数を使用する
- `tests/games/snow-breakout.test.mjs` — 共通間隔を検証する
- `SPEC.md`、`plan.md` — モード差のない仕様へ更新する

## 影響範囲
- 通常モードのフェーズ2と最終フェーズの音符間隔。ハードの音符間隔は変わらない

## 検証方法
- ゲームテスト、lint、型チェック、production buildを実行する。ブラウザ確認は許可がある場合に行う

## 懸念点・制約
- ブラウザ利用には事前許可が必要なため実画面での比較は行えない

---

# ボス魔法弾・雪結晶の独立発射とバー側面返球

## 対応する仕様
- `SPEC.md` のボス定期魔法弾、通常フェーズ1・粉雪中の雪結晶、バー側面の返球

## 実装方針
- 共通の交互発射タイマーを魔法弾と雪結晶の2タイマーへ分ける。魔法弾は2.4秒間隔、雪結晶は従来の実効7.2秒間隔を維持する
- 技開始後の初回発射は魔法弾0.9秒、雪結晶4.5秒とし、同フレームに両方が期限に達した場合は魔法弾を先に出して雪結晶を次フレームへ回す
- バーで返すハートボールのY速度が下向きになった場合は符号を反転し、X速度は維持する

## 変更予定のファイルと理由
- `SPEC.md`、`plan.md` — 攻撃周期と返球仕様を記録する
- `lib/games/snowBreakout.ts` — 発射スケジュールの定数を共有し、不要な交互発射処理を削除する
- `components/games/SnowBreakoutGame.tsx` — タイマー2つと返球方向を変更し、旧リトライ保存データの発射タイマーを補完する
- `tests/games/snow-breakout.test.mjs` — 発射周期、初回のずれ、側面返球を検証する

## 影響範囲
- 通常・ハードのボス魔法弾、通常のフェーズ1と粉雪の雪結晶、ハートボールのバー返球。道中敵の弾とプレゼント返球は変更しない

## 検証方法
- ゲームテスト、lint、型チェック、production build、差分確認。ブラウザ確認は許可がある場合に行う

## 懸念点・制約
- ブラウザ利用には事前許可が必要なため実画面での発射タイミングは未確認

---

# サンタ・クレースの挑戦：買い切り購入

- 対応仕様：30コインまたはStripeの300円でゲームを購入し、購入後のリトライ・ランキング登録を無料にする。既存の消費仕様より本依頼を優先する。
- 実装方針：ユーザードキュメントのサーバー専用フラグで所有を管理する。コイン購入は残高確認とフラグ更新をトランザクションで行う。円購入はサーバー固定金額のCheckoutと署名検証済みWebhookで反映する。WebhookはイベントIDで冪等化する。
- 変更予定：ゲーム詳細の購入UI、購入API、Webhook処理、プロフィール型とRules、リトライ・ランキングAPIと表示、関連テスト、SPEC.md。
- 影響範囲：ゲーム詳細、ゲーム画面、ランキング、ユーザーデータ、決済。既存商品には影響させない。
- 検証方法：関連テスト、全体テスト、lint、型チェック、build、差分確認。ブラウザ確認は事前許可がある場合のみ。
- 懸念点：Stripe本番の実決済とWebhook配信はローカル環境では確認できない。

---

# 管理者設定画面の購入テスト導線

- 対応仕様：管理者の設定画面にもコイン購入とチケット購入を表示し、購入を試せるようにする。
- 実装方針：既存の購入UIを管理者にも表示し、アカウント購入APIとデバッグ購入の管理者権限を許可する。管理画面リンクと固定アカウント表示は維持する。
- 変更予定：`components/auth/AccountControls.tsx`、`app/api/account/checkout/route.ts`、`lib/accountPurchases.server.ts`、`SPEC.md`、関連テスト。
- 影響範囲：管理者の設定画面とアカウント購入。一般ユーザーの購入処理は変更しない。
- 検証方法：関連テスト、lint、型チェック、build、差分確認。ブラウザ確認は事前許可がある場合のみ。
- 懸念点：Stripeの実決済とWebhookはローカル環境では未確認。

---

# チケット表示文言とStripeのサークル復帰先

- 対応仕様：青・夜チケットの説明と月額表示を更新し、アカウント購入・契約管理からの戻り先をサークルページにする。
- 実装方針：設定モーダルの文言を変更する。Checkoutの戻り先未指定時とCustomer Portalの戻り先を`/circle`にし、ゲーム中の購入など明示された戻り先は維持する。
- 変更予定：`components/auth/AccountControls.tsx`、`app/api/account/checkout/route.ts`、`app/api/account/portal/route.ts`、`SPEC.md`、関連テスト。
- 影響範囲：アカウント設定の表示、Stripe Checkoutの成功・キャンセル後、契約管理からの復帰。決済額と権限は変更しない。
- 検証方法：関連テスト、全体テスト、lint、型チェック、build、差分確認。ブラウザ確認は事前許可がある場合のみ。
- 懸念点：青チケットの実際の権利は既存の実装のままで、今回の依頼は表示文言の変更に限定する。

---

# 作品購入時のコイン不足からの復帰

- 対応仕様：作品購入の残高不足時は中継ボタンを表示せず、コイン購入モーダルへ直接進む。コイン購入モーダルを閉じたら作品購入の選択へ戻す。
- 実装方針：同時に2つの操作可能なモーダルを置かず、アカウントモーダルが閉じた通知で作品購入モーダルを再表示する。Stripe遷移時は明示的な戻り先とクエリでゲーム詳細・購入状態を復元する。
- 変更予定：`SnowBreakoutPurchase.tsx`、`AccountControls.tsx`、`SPEC.md`、関連テスト。
- 影響範囲：作品購入からのコイン購入導線とStripe復帰。リトライ専用の再開処理は維持する。
- 検証方法：関連テスト、全体テスト、lint、型チェック、build、差分確認。ブラウザ確認は事前許可がある場合のみ。
- 懸念点：Stripeの実遷移とWebhookはローカル環境では未確認。

---

# 青チケットのゲーム特典と月額期限の確認

- 対応仕様：青チケットが有効な間だけサンタ・クレースのリトライとランキング登録を無料にする。買い切り購入の30コインはチケット中も必要。コイン不足時はコイン購入と青チケットを案内する。青・夜チケットの月額更新と期限失効を確認・修正する。
- 実装方針：Stripeサブスクリプションの状態と期間終了日時から有効性を共通判定し、クライアント表示とサーバーのコイン消費を一致させる。作成・更新・削除・請求のWebhookで期間を反映し、期限切れはWebhookなしでも無効にする。Checkoutで月額Priceを検証する。
- 変更予定：`lib/accountPurchaseProducts.ts`、`lib/accountPurchases.server.ts`、`app/api/account/checkout/route.ts`、`app/api/account/webhook/route.ts`、`components/auth/FirebaseAuthProvider.tsx`、`components/auth/AccountControls.tsx`、ゲームのリトライ・ランキングAPI/UI、`SPEC.md`、関連テスト。
- 影響範囲：チケット表示・購入可否、コイン残高、サンタ・クレースのリトライとランキング、Stripe Webhook、既存の旧planデータ。
- 検証方法：有効期間の境界とイベント処理のテスト、全体テスト、lint、型チェック、build、差分確認。Stripe実決済とブラウザは環境・許可が整う場合のみ。
- 懸念点：既存の期間終了日時がないStripe契約はWebhookで期限が反映されるまで有効性を証明できない。旧planの権利は移行互換性を別途考慮する。

---

# サンタ・クレースの挑戦：ボス開始の開発専用化

- 対応する仕様：`SPEC.md` のゲーム個別ページ、通常・ハードのボス開始、デバッグ記録の扱い。今回の依頼に従い、2つのデバッグ入口を本番で閉じる。
- 実装方針：既存のデバッグ用環境変数は用途が異なるため、サークル共通の`NEXT_PUBLIC_CIRCLE_TEST_MODE=true` と開発環境の両方を条件にする。既存のテーマ・イベント用デバッグ表示にも適用し、ボタン表示と直接URLの判定に同じ関数を使う。フラグ未設定時は直接URLを404にする。ゲーム本体のデバッグ開始処理は残す。
- 変更予定ファイル：`data/themeConfig.ts`（共通条件とテーマ・イベントのデバッグ表示）、`app/games/[id]/page.tsx`（ボタン）、`app/games/[id]/play/page.tsx`（直接URL）、`.env.example` と `.env.local` と `README.md`（設定方法）、`SPEC.md`（公開条件）、`tests/games/public-games.test.mjs`（回帰テスト）。
- 影響範囲：通常・ハードのボス開始入口のみ。通常START、ハード道中、ランキングは維持する。
- 検証方法：関連テスト、lint、型チェック、production build、差分確認。ブラウザ確認は `AGENTS.md` の事前許可が必要なため未実施とする。
- 懸念点・制約：開発環境でもフラグがなければボス開始は使えない。

---

# サンタ・クレースの挑戦：公開日による表示制御

- 対応する仕様：`SPEC.md` のブラウザゲーム公開範囲と、日本時間2026年12月24日18:00以前の非表示。`NEXT_PUBLIC_CIRCLE_TEST_MODE=true` のローカル開発は公開前も表示する。
- 実装方針：ゲーム定義に日本時間の公開日時を設定し、共通の公開判定を一覧、サークルトップ、サイトマップ、個別・プレイの直接URLへ適用する。日時の境界はサーバーの現在時刻で判定し、静的生成による公開状態の固定を避ける。
- 変更予定ファイル：`data/browserGames.ts`（公開日時と判定）、`app/games/page.tsx`、`components/sections/CircleLatestSections.tsx`、`app/games/[id]/page.tsx`、`app/games/[id]/play/page.tsx`、`data/siteMap.ts`、`app/sitemap.ts`、`app/sitemap/page.tsx`、`SPEC.md`、`tests/games/public-games.test.mjs`。
- 影響範囲：サークルトップのゲーム欄、ゲーム一覧、個別・プレイURL、HTML/XMLサイトマップと構造化データ。通常の公開後のゲーム動作は維持する。
- 検証方法：公開日時の直前・直後とテストモードのテスト、ゲーム系テスト、lint、型チェック、production build、差分確認。
- 未確定事項：なし。
# サンタ・クレースの挑戦：通常クリア後のハードモード解放

- 対応する仕様：通常モードをクリアした時だけ「ハードモードが解放されました」をクリア画面に表示し、ゲーム個別ページのSTARTより下へハードモード入口を追加する。デバッグ開始は解放対象外とする。
- 初回実装方針：通常クリアでブラウザのCookieへ解放状態を保存する。ゲーム個別ページのボタン表示とハードモード直URLの判定に同じCookieを使う。サークルテストモードでは未解放でもハードを試せるようにする。ハードモードボタンはSTARTのすぐ下に置き、ランキングはその下に配置する。
- 変更予定ファイル：`lib/games/snowBreakoutUnlock.ts`（解放状態）、`components/games/SnowBreakoutGame.tsx`（クリア時の表示・保存）、`app/games/[id]/page.tsx`（ボタン）、`app/games/[id]/play/page.tsx`（直URL）、`SPEC.md`（仕様）、`tests/games/public-games.test.mjs`（回帰テスト）。
- 影響範囲：通常クリア画面とハードモード導線。既存の操作方法選択、通常START、ランキング登録は維持する。
- 検証方法：関連テスト、ゲーム系テスト、lint、型チェック、production build、差分確認。
- 懸念点：初回実装のCookie保存は、末尾のログイン状態に応じた保存仕様へ変更した。

---

---

# 営業リンク管理

## 対応する仕様

- サークル側のFirebase Authenticationと`users/{uid}.role == "admin"`を共用する
- 会社ヘッダーに管理者限定の設定メニューを追加し、会社ページではサークル側の固定アカウント管理を非表示にする
- 未ログイン・一般アカウントでは管理案内を出さず404を表示する
- 会社別一覧でPDFを追加・差し替え・取り外す。1社1件・1URLのまま、未添付時はHPへ、添付時はPDFを直接表示する。
- 右下のフロートボタンからモーダルを開いてリンクを発行する
- `/proposal/短い表記-推測困難なID`から会社内ページへ転送する
- 送信経路と送付日は保持せず、発行日をサーバー側で自動記録する
- 会社名検索、閲覧状況、有効なリンクのみ表示の絞り込みと、会社単位の一覧を提供する
- 1社につきリンク1件に制限し、無効化・再有効化に加えて削除を提供する
- HEAD、既知Bot、リンクプレビュー、短時間の連続アクセスを除外し、IPと閲覧者識別Cookieを保存しない

## 実装方針

- 管理APIはすべて`requireFirebaseAdmin`でIDトークンとFirestoreの管理者権限を検証する
- Firestoreの`salesProposals`を正本とし、会社名、URL用表記、発行日、有効状態、アクセス集計を保存する
- 正規化した会社名のロック文書をトランザクションで管理し、同時操作を含めて1社1リンクを保証する
- URLのIDは`randomBytes(16)`による128-bitのBase64URL文字列とし、URL用表記は小文字英数字とハイフンに制限する
- HPリンクの転送先はコード上の既存会社ページ許可リストからだけ選択でき、サーバーでも同じ許可リストを検証する
- PDFは3 MiBまでを管理者APIから非公開Storageへ保存し、公開営業URLでサーバーが有効な最新版だけを配信する。差し替え・取り外し時は旧ファイルを非公開のまま削除する。
- アクセス数はリンク文書のトランザクションで加算し、60秒以内の連続GETはリンク単位で除外する

## 変更予定のファイルと理由

- `components/corporate/CorporateLayout.tsx`, `components/corporate/CorporateAdminLink.tsx`, `app/globals.css`: 管理者限定の歯車と管理画面のレスポンシブUI
- `app/sales-links/page.tsx`, `components/corporate/SalesLinkManager.tsx`: 管理者ガード、発行、コピー、更新、会社別一覧、絞り込み
- `data/corporateProposalDestinations.ts`: HPリンクの許可された既存ページを一元管理
- `lib/sales-proposals/**`: 型、入力検証、ステータス判定、Bot/プレビュー除外、Firestore・Storage処理
- `app/api/sales-proposals/**`: 一覧取得、作成、更新、削除を管理者限定APIとして実装
- `app/proposal/[slug]/route.ts`: 内部ページ転送、アクセス集計、無効化の反映
- `firestore.rules`: 営業データへのクライアント直接アクセスを拒否
- `app/robots.ts`, `lib/siteDiscovery.ts`: 管理画面と専用URLを検索対象から除外
- `tests/sales-proposals/tracking.test.ts`: 閲覧状態とBot・プレビュー・短時間連続アクセス除外の再発防止

## 影響範囲

- 会社サイトの共通ヘッダーと新規管理画面
- Firestoreの`salesProposals`
- `/proposal/*`のサーバー配信とクローラー制御
- サークル管理画面、既存の`/go`アクセス分析、メール送信機能は変更しない

## 検証方法

- 追加する単体テストで0回・1回・2回以の表示、Bot/プレビュー/HEAD/連続GET除外を確認する
- Firebase Emulatorが利用できる場合は未ログイン・一般・管理者API、1社1リンク制約、転送、無効化、削除を確認する
- `npm run lint`、`npx tsc --noEmit --incremental false`、`npm run build`を実行する
- ブラウザ確認はAGENTS.mdの指定に従い、必要な場合は実行前に許可を得る

## 懸念点・制約・未確定事項

- CookieやIPを用いないため、短時間内の別人のアクセスも同一リンクでは重複として除外される可能性がある
- Bot判定はUser-Agentとプレビュー用ヘッダーによるため、識別情報を偽装する自動取得まで完全に除外はできない
- Firebase RulesとStorage Rulesの本番反映、Vercelへのデプロイは別途確認後に行う

---

# サンタ・クレースの挑戦：ログイン状態に応じたハードモード解放保存

- 対応する仕様：通常クリア時の解放状態は未ログインならCookie、ログイン中ならユーザーのFirestoreデータに保存する。ログイン中の表示と直URLはDBの解放状態に従う。
- 実装方針：ユーザー型とFirestoreルールに解放日時を追加する。クリア時は認証確定後に保存先を選ぶ。個別ページとプレイページは共通のクライアント判定を使い、認証・プロフィール読込中はハードモードを表示しない。サークルテストモードは従来どおり解放判定を省く。
- 変更予定ファイル：`SPEC.md`、`lib/firebase/types.ts`、`firestore.rules`、`components/auth/FirebaseAuthProvider.tsx`、`components/games/SnowBreakoutGame.tsx`、`components/games/SnowBreakoutHardModeAccess.tsx`、ゲーム個別・プレイページ、ゲーム系テスト。
- 影響範囲：ハードモード解放保存と表示、直接URL。通常START、ランキング、デバッグ開始は維持する。
- 検証方法：関連テスト、lint、型チェック、production build、差分確認。ブラウザ確認は許可が必要。
- 懸念点：Firebase Authはクライアントで確定するため、ログイン中の直URLの404判定は認証情報読込後に行う。Firestoreルールのデプロイが必要。
