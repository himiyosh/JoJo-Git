import { defineMermaidSetup } from '@slidev/types'

// Brand the gitGraph diagrams: main = git-orange, fix = amber (no off-brand magenta).
export default defineMermaidSetup(() => ({
  theme: 'base',
  // Horizontal, brand-legible commit labels: mermaid rotates them ~-45° by
  // default, which is unreadable on a dark deck (overlapping, low-contrast).
  gitGraph: { rotateCommitLabel: false },
  themeVariables: {
    git0: '#f0502f',
    git1: '#f9a13a',
    git2: '#fbbf24',
    gitBranchLabel0: '#0b0d15',
    gitBranchLabel1: '#0b0d15',
    gitBranchLabel2: '#0b0d15',
    commitLabelColor: '#e6eaf2',
    commitLabelBackground: 'transparent',
    commitLabelFontSize: '13px',
    tagLabelColor: '#ffffff',
    tagLabelBackground: '#f0502f',
    tagLabelBorder: '#f9a13a',
  },
}))
