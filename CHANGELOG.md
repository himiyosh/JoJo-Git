# 変更履歴

このファイルには、JoJo-Gitの利用者に影響する主な変更を記録します。形式は [Semantic Versioning](https://semver.org/lang/ja/) を参考にし、commitの一覧ではなく、閲覧・学習・発表で認識できる効果をまとめます。

## [Unreleased]

### Highlights

- スマートフォン、全文検索、キーボード、印刷に対応する静的Readerを追加し、投影スライドと同じ教材を通常のWeb文書として読めるようにしました。
- Git初学者向けの学習導線を全36枚へ再構成し、clone、shallow clone、fetch、pull、forkを「どのコピーを、どこへ作る／更新するか」から比較できるようにしました。

### Added

- 全スライドの公開登壇者ノート、投影サムネイル、外部出典から `/reader/` を自動生成するbuildと、no-JS・モバイル・印刷・Pages baseを確認するQAを追加しました。
- detached HEAD、ahead / behind / diverged、merge / rebase、stash、revert、reflogを、安全な次の一手と復旧導線まで含めて説明しました。
- squash mergeを通常 merge / fast-forward / rebaseと比較し、PR単位の利点、失われる追跡粒度、squash後のbranch / worktree整理に必要な安全確認まで追加しました。
- 目次、公式資料、用語集との往復を整え、Readerと投影スライドのどちらからも調べ直せるようにしました。

### Changed

- 「4つのエリア」「コミットは写真」「ブランチは付箋」を軸に、コマンド列挙より先に状態と判断基準を理解する7章構成へ改めました。
- 数字付き章扉を章題領域と章番号領域へ分離し、Gitオレンジ、濃紺、白を中心とした視覚階層を全ページで統一しました。
- 「4つのエリア」「HEADとbranch」「ahead / behind」の基幹図を拡大し、投影時に操作ラベルと参照の動きを追いやすくしました。
- READMEを閲覧者優先の順序へ変更し、投影スライド、Reader、開発・公開手順の役割を分けました。

### Fixed

- 章番号と章題の重なり、述語やGit用語の不自然な改行、孤立行を修正し、実レンダリング行を自動検査するようにしました。
- GitHub Pagesのbase-path遷移、用語集から元の語へ戻るフォーカス、Readerの履歴移動と公開ノート検査を修正しました。
- `origin/main`、`git pull`、fast-forward、merge / rebaseなど、初学者が誤解しやすい説明を公式仕様に沿う表現へ改めました。

## [v1.0.0] - 2026-06-27

### Added

- JoJoシリーズ第2弾として、「4つのエリア」「コミットは写真」「ブランチは付箋」でGitの基礎を学ぶ日本語Slidevスライドを初公開しました。
- ローカル起動、Web build、PDF出力に対応する最初のプロジェクト構成を追加しました。

[Unreleased]: https://github.com/himiyosh/JoJo-Git/compare/e71edaf46059775ac15ea616443acf11cb95379e...HEAD
[v1.0.0]: https://github.com/himiyosh/JoJo-Git/commit/e71edaf46059775ac15ea616443acf11cb95379e
