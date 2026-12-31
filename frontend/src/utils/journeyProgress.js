export const journeyQuests = [
  {
    id: 'character-sheet',
    page: 'Character sheet',
    title: 'Explore your character',
    description: 'Discover the strengths and signals that shape your professional profile.',
    reward: 120,
    icon: '◈',
  },
  {
    id: 'skill-tree',
    page: 'Skill tree',
    title: 'Explore your skill tree',
    description: 'Review your skill landscape and growth ideas, then decide what fits you.',
    reward: 180,
    icon: '✦',
  },
  {
    id: 'guild-code',
    page: 'FAQs',
    title: 'Know the guild code',
    description: 'See how privacy, choice, and people-first guardrails shape this journey.',
    reward: 80,
    icon: '⌘',
  },
]

const hunterRanks = [
  { name: 'E', threshold: 0 },
  { name: 'D', threshold: 120 },
  { name: 'C', threshold: 300 },
  { name: 'B', threshold: 540 },
  { name: 'A', threshold: 840 },
  { name: 'S', threshold: 1200 },
]

export function getJourneyRank(experience) {
  const currentIndex = hunterRanks.findLastIndex(
    (rank) => experience >= rank.threshold,
  )
  const current = hunterRanks[Math.max(currentIndex, 0)]
  const next = hunterRanks[currentIndex + 1]
  const progress = next
    ? Math.round(
        ((experience - current.threshold) / (next.threshold - current.threshold)) * 100,
      )
    : 100

  return { current: current.name, next: next?.name, progress }
}
