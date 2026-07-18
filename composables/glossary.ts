import { ref } from 'vue'

export interface GlossaryEntry {
  id: string
  term: string
  en?: string
  short: readonly string[]
}

export const GLOSSARY: GlossaryEntry[] = [
  { id: 'working-tree', term: '作業ツリー', en: 'Working Tree', short: ['いま編集しているファイルが見える場所。', 'まだ履歴ではない。'] },
  { id: 'staging', term: 'ステージ', en: 'Staging / Index', short: ['次のコミットに含める変更を選び、', '一時的に置く予約エリア。'] },
  { id: 'commit', term: 'コミット', en: 'Commit', short: ['追跡対象ファイルを写した、', 'その時点のスナップショット。'] },
  { id: 'branch', term: 'ブランチ', en: 'Branch', short: ['あるコミットを指す、', '移動できる軽い付箋。'] },
  { id: 'head', term: 'HEAD', en: 'Current position', short: ['いま作業しているブランチ、', 'またはコミットを示す現在地。'] },
  { id: 'detached-head', term: 'detached HEAD', en: 'Detached HEAD', short: ['HEAD がブランチを介さず、', 'コミットを直接指す状態。'] },
  { id: 'remote', term: 'リモート', en: 'Remote', short: ['別リポジトリの接続先を表す、', 'リモート設定の名前。'] },
  { id: 'origin', term: 'origin', en: 'Default remote name', short: ['clone 元へ慣例的に付くリモート名。', '特別な予約語ではない。'] },
  { id: 'origin-main', term: 'origin/main', en: 'Remote-tracking branch', short: ['取得済みのリモート main を示す、', '手元にある追跡参照。'] },
  { id: 'clone', term: 'clone', en: 'Initial local copy', short: ['履歴と設定を含む、', '最初のローカル複製。'] },
  { id: 'fetch', term: 'fetch', en: 'Download only', short: ['共有側の履歴と追跡参照を更新。', '作業ツリーへは統合しない。'] },
  { id: 'pull', term: 'pull', en: 'Fetch + integrate', short: ['fetch のあと、設定に応じて', 'merge / rebase で統合する。'] },
  { id: 'fork', term: 'fork', en: 'Server-side copy', short: ['GitHub などで作る、', 'サーバー側の自分用コピー。'] },
  { id: 'fast-forward', term: 'fast-forward', en: 'FF', short: ['分岐がなければ、', '付箋だけを前へ進める合流。'] },
  { id: 'merge-rebase', term: 'merge / rebase', en: 'Integration choices', short: ['履歴を残す合流と、', '未共有履歴を積み直す方法。'] },
  { id: 'squash-merge', term: 'squash merge', en: 'Squash and merge', short: ['複数commitの合計差分を、', 'target上の新しい1commitへ畳む。'] },
  { id: 'reflog', term: 'reflog', en: 'Reference log', short: ['HEAD などの移動を、', '手元で探すための記録。'] },
]

export const activeTerm = ref<string | null>(null)
export const termHits = ref(0)
export const originPage = ref<number | null>(null)
export const originTermOccurrence = ref(0)
export const returnFocusTerm = ref<string | null>(null)
export const returnFocusOccurrence = ref(0)
export const TERM_IDS = new Set(GLOSSARY.map(entry => entry.id))
