import { useState } from 'react'

export default function QuestMap({
  profile,
  onStart,
  onSkill,
  onFaq,
}) {
  const [selectedId, setSelectedId] = useState('skills')

  const quests = [
    {
      id: 'discover',
      chapter: 'REGION 01 · SUNLIT BASECAMP',
      shortChapter: 'CHAPTER 01',
      title: 'Character Sheet & Strengths',
      subtitle: `Explore your ${profile?.mbti || 'personal'} strengths and what energizes your work—no grading, just clarity.`,
      xp: '+120 XP',
      status: 'complete',
      icon: '✓',
      coords: { x: 16, y: 68 },
      actionLabel: 'Open Character sheet',
      onAction: () => onStart && onStart(),
      aiRole: 'Zero AI evaluation here—this chapter reflects your authentic strengths and style.',
    },
    {
      id: 'skills',
      chapter: 'REGION 02 · ARTISAN WORKSHOP',
      shortChapter: 'CHAPTER 02',
      title: 'Skill Tree & AI Toolbelt',
      subtitle: `Build on ${profile?.growth || 'your core craft'} and hand-pick optional AI helpers to lighten repetitive tasks.`,
      xp: '+180 XP',
      status: 'active',
      icon: '⚔',
      coords: { x: 50, y: 34 },
      actionLabel: 'Enter Skill tree',
      onAction: () => onSkill && onSkill(),
      aiRole: 'You choose which tools to equip—AI handles busywork while you keep creative control.',
    },
    {
      id: 'guild-guide',
      chapter: 'REGION 03 · SANCTUARY ARCHIVES',
      shortChapter: 'CHAPTER 03',
      title: 'Guild Charter & FAQs',
      subtitle: 'Read clear answers on privacy, psychological safety, and how AHLLIX supports your career growth.',
      xp: 'Always Open',
      status: 'ready',
      icon: '✦',
      coords: { x: 84, y: 58 },
      actionLabel: 'Read People-First FAQs',
      onAction: () => onFaq && onFaq(),
      aiRole: 'Transparent guardrails: AHLLIX never scores your job security or decides your future.',
    },
  ]

  const activeNode =
    quests.find((node) => node.id === selectedId) || quests[1]

  return (
    <section className="quest-map" aria-label="Career journey overworld map">
      <div className="map-heading">
        <div>
          <span className="map-eyebrow">YOUR ADVENTURE MAP</span>
          <h2>Explore your quest at your own pace</h2>
        </div>
        <div className="map-status-pill">
          <span className="status-dot" aria-hidden="true" />
          <strong>1 region complete · 2 ready to explore</strong>
        </div>
      </div>

      <div className="overworld-canvas">
        <span className="terrain-landmark landmark-camp" aria-hidden="true">
          ⛺ Basecamp
        </span>
        <span className="terrain-landmark landmark-woods" aria-hidden="true">
          🌲 Craft Woods
        </span>
        <span className="terrain-landmark landmark-peaks" aria-hidden="true">
          🏛 Sanctuary Archives
        </span>

        <svg
          className="overworld-svg"
          viewBox="0 0 1000 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 160 218 C 290 218, 350 108, 500 108 C 650 108, 700 185, 840 185"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="6"
            strokeDasharray="12 12"
            strokeLinecap="round"
          />
          <path
            d="M 160 218 C 290 218, 350 108, 500 108"
            fill="none"
            stroke="var(--quest-accent, #d97706)"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>

        {quests.map((node) => {
          const isSelected = node.id === activeNode.id
          return (
            <button
              key={node.id}
              type="button"
              style={{ left: `${node.coords.x}%`, top: `${node.coords.y}%` }}
              className={`waypoint-pin ${node.status} ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedId(node.id)}
              aria-pressed={isSelected}
            >
              {node.status === 'active' && (
                <span className="you-are-here-flag">NEXT STEP</span>
              )}
              <span className="pin-medallion" aria-hidden="true">
                {node.icon}
              </span>
              <span className="pin-label">
                <small>{node.shortChapter}</small>
                <strong>{node.title}</strong>
                <b>{node.xp}</b>
              </span>
            </button>
          )
        })}
      </div>

      <div className="quest-briefing-card" role="region" aria-live="polite">
        <div className="briefing-main">
          <small className="briefing-region">{activeNode.chapter}</small>
          <h3>{activeNode.title}</h3>
          <p>{activeNode.subtitle}</p>
          <div className="briefing-ai-note">
            <span aria-hidden="true">🛡️</span>
            <span>{activeNode.aiRole}</span>
          </div>
        </div>

        <div className="briefing-actions">
          <button
            type="button"
            className="primary-button"
            onClick={activeNode.onAction}
          >
            {activeNode.actionLabel} <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  )
}
