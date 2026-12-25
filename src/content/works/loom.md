---
title: "Loom"
description: "Claude Code のセッションをノードグラフで可視化するデスクトップアプリ"
eyecatch: "/images/loom/graph-horizontal.png"
thumbnail: "/images/loom/thumb.webp"
type: "web"
category: "個人開発"
year: 2026
soft: ["Flutter", "Dart", "Riverpod", "MCP", "macOS", "Windows"]
---

## 概要

Claude Code のセッションを**ノードグラフ**で可視化する macOS / Windows 向けデスクトップアプリ。
メインセッション → サブエージェント → ツール / MCP 呼び出しの流れを、実行中はリアルタイムに、
終了後は過去ログのリプレイとして表示する。

「エージェントが今なにをしているのか」「どのサブエージェントがどれだけコストを使ったのか」が
ログを追わずに一目で分かることを目指した個人開発プロジェクト。

![ノードグラフ](/images/loom/graph-horizontal.png)

左 → 右のツリーでサブエージェントのファンアウトを俯瞰し、ノードを選べば右のインスペクタに内訳が出る。
連続したツール呼び出しは自動でグループ化され、必要なときだけ個別に展開できる。

## 主な機能

### ライブ + 履歴

`~/.claude/projects` 配下の jsonl を tail し、実行中のセッションをそのまま画面に流す。
過去のセッションはタイムライン上でリプレイ再生できる。

![ライブ表示](/images/loom/live.png)

### 親子が確定的に繋がるグラフ

サブエージェントはメタ情報の `toolUseId` で親ノードと確定的に接続し、
ツール呼び出しは `tool_use ↔ tool_result` の対応から実行中 / 完了 / エラーを解決している。
推測に頼らないので、並列に走ったエージェントでも取り違えが起きない。

### 縦 / 横の 2 レイアウト

横は左 → 右のツリーで、サブエージェントのファンアウトを俯瞰しやすい。
縦はインデント型のアウトライン表示で、長い逐次ツール列を追うのに向く。ツールバーで切り替える。

### コスト分析

`message.usage` のトークン数と料金表から、入力 / 出力 / キャッシュ書込 / キャッシュ読取に分けてコストを算出。
モデル別の内訳も出るので、どのモデルがどれだけ食っているかが分かる。
料金が未登録のモデルは黙って 0 円にせず「価格未設定」として明示する。

![コスト分析](/images/loom/cost-analytics.png)

### MCP ハブ

`mcp__<server>__<tool>` 形式のツール名から MCP サーバーを判別し、呼び出し回数とエラー数を集計。
Loom 自身も MCP サーバーとして Claude Code に登録でき、ボトルネック・コスト・並列化の余地を
Claude 自身に問い合わせられる。

![MCP ハブ](/images/loom/mcp-hub.png)

## 技術スタック

- **Flutter / Dart** — macOS・Windows 向けデスクトップアプリ
- **Riverpod** — 状態管理
- **CustomPainter** — ノードグラフの描画とレイアウト計算を自前実装
- **MCP サーバー** — Claude Code から Loom の集計を参照できる同梱サーバー
- **ヘッドレス検証ツール** — 実データでのグラフ構築とライブ tail を CLI で検証

## 開発で取り組んだこと

- jsonl の追記を監視して差分だけを取り込む ingest 層と、グラフ構築（join / fold）を分離
- Windows での描画不具合を切り分け、原因が DWM の Multi-Plane Overlay 合成にあることを特定。
  GPU / ソフトウェアラスタライザを切り替えられる仕組みを診断用に用意した
- 配布物を 1 ファイルに保ったまま、安定パスの dispatcher と versioned runtime を分ける
  Windows 配布構成を設計
