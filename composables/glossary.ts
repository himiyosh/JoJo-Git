import { ref } from 'vue'

export interface GlossaryEntry {
  id: string
  term: string
  en?: string
  short: string
}

export const GLOSSARY: GlossaryEntry[] = [
  { id: 'working-tree', term: '作業ツリー', en: 'Working Tree', short: 'いま編集しているファイルが見える場所。まだ履歴ではない。' },
  { id: 'staging', term: 'ステージ', en: 'Staging / Index', short: '次のコミットに含める変更を選んで置く予約エリア。' },
  { id: 'commit', term: 'コミット', en: 'Commit', short: '追跡対象ファイルの、その時点のスナップショット。' },
  { id: 'branch', term: 'ブランチ', en: 'Branch', short: 'あるコミットを指す、移動できる軽い参照（付箋）。' },
  { id: 'head', term: 'HEAD', en: 'Current position', short: 'いま作業しているブランチ、またはコミットを示す現在地。' },
  { id: 'detached-head', term: 'detached HEAD', en: 'Detached HEAD', short: 'HEAD がブランチを介さず、コミットを直接指している状態。' },
  { id: 'remote', term: 'リモート', en: 'Remote', short: 'ネットワーク上の別リポジトリへ付ける接続先の名前。' },
  { id: 'origin', term: 'origin', en: 'Default remote name', short: 'clone 元へ慣例的に付くリモート名。特別な予約語ではない。' },
  { id: 'origin-main', term: 'origin/main', en: 'Remote-tracking branch', short: '最後に取得したリモート main の状態を、手元で覚える参照。' },
  { id: 'clone', term: 'clone', en: 'Initial local copy', short: '履歴を取得し、リモート設定と作業ツリーを作る初回複製。' },
  { id: 'fetch', term: 'fetch', en: 'Download only', short: 'リモートの履歴と追跡参照を更新する。作業ツリーへ統合しない。' },
  { id: 'pull', term: 'pull', en: 'Fetch + integrate', short: '取得後、設定に応じて merge または rebase で統合する。' },
  { id: 'fork', term: 'fork', en: 'Server-side copy', short: 'GitHub などで作る、元とは別のサーバー側リポジトリ。' },
  { id: 'fast-forward', term: 'fast-forward', en: 'FF', short: '分岐がないとき、ブランチの参照だけを前へ進める合流。' },
  { id: 'merge-rebase', term: 'merge / rebase', en: 'Integration choices', short: '履歴を残して合流する方法と、未共有履歴を積み直す方法。' },
  { id: 'reflog', term: 'reflog', en: 'Reference log', short: 'HEAD などの参照がどこへ動いたかを、手元で探す記録。' },
]

export const activeTerm = ref<string | null>(null)
export const termHits = ref(0)
export const originPage = ref<number | null>(null)
export const originTermOccurrence = ref(0)
export const returnFocusTerm = ref<string | null>(null)
export const returnFocusOccurrence = ref(0)
export const TERM_IDS = new Set(GLOSSARY.map(entry => entry.id))
