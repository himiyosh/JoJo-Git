import { defineMermaidSetup } from '@slidev/types'

// Brand the gitGraph diagrams: main = git-orange, fix = amber (no off-brand magenta).
export default defineMermaidSetup(() => ({
  theme: 'base',
  themeVariables: {
    git0: '#f0502f',
    git1: '#f9a13a',
    git2: '#fbbf24',
    gitBranchLabel0: '#0b0d15',
    gitBranchLabel1: '#0b0d15',
    gitBranchLabel2: '#0b0d15',
    commitLabelColor: '#c6cdda',
    commitLabelBackground: 'transparent',
    tagLabelColor: '#ffffff',
    tagLabelBackground: '#f0502f',
    tagLabelBorder: '#f9a13a',
  },
}))
