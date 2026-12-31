import AnimeAvatar from '../components/AnimeAvatar.jsx'
import { journeyQuests } from '../utils/journeyProgress.js'
import './CareerHub.css'

export default function Intro({
  profile,
  avatarThemeKey,
  completedQuests,
  journeyRank,
  onCustomize,
  onStart,
  onSkill,
  onFaq,
}) {
  const completedCount = completedQuests.length
  const nextQuest = journeyQuests.find(
    (quest) => !completedQuests.includes(quest.id),
  )
  const continueQuest = nextQuest || journeyQuests[0]
  const continueAction = {
    'Character sheet': onStart,
    'Skill tree': onSkill,
    FAQs: onFaq,
  }[continueQuest.page]

  return (
    <div className="hunter-hub">
      <section className="hunter-hero">
        <div className="hunter-hero-copy">
          <div className="hunter-eyebrow"><span /> YOUR CAREER · YOUR QUEST</div>
          <h1>
            The next level is <em>yours to earn.</em>
          </h1>
          <p>
            Every career has its own path. Explore your strengths, choose what
            to train, and build a future that feels like yours.
          </p>
          <button
            type="button"
            className="hunter-primary-button"
            onClick={continueAction}
          >
            {nextQuest ? 'Continue your quest' : 'Revisit your journey'}
            <span aria-hidden="true">↗</span>
          </button>
          <div className="hunter-progress">
            <div className="hunter-progress-label">
              <span>HUNTER RANK {journeyRank.current}</span>
              <strong>
                {journeyRank.next
                  ? `${journeyRank.next} rank · ${journeyRank.progress}%`
                  : 'MAX RANK'}
              </strong>
            </div>
            <div
              className="hunter-progress-track"
              role="progressbar"
              aria-label="Progress to next Hunter rank"
              aria-valuenow={journeyRank.progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <i style={{ width: `${journeyRank.progress}%` }} />
            </div>
            <small>Exploration XP only · never an employee score</small>
          </div>
        </div>
        <div className="hunter-hero-character" aria-label="Your career character">
          <div className="hunter-sigil" aria-hidden="true">A</div>
          <div className="hunter-character-card">
            <div className="hunter-character-topline">
              <span>PLAYER PROFILE</span>
              <strong>{journeyRank.current}-RANK</strong>
            </div>
            <div className="hunter-portrait portrait">
              <AnimeAvatar mbti={profile.mbti} themeKey={avatarThemeKey} />
            </div>
            <div className="hunter-character-name">
              <strong>{profile.name}</strong>
              <small>{profile.role}</small>
              <span>{profile.mbti} · {profile.level}</span>
              <button
                className="hunter-customize-button"
                type="button"
                onClick={onCustomize}
              >
                ✦ Customize avatar
              </button>
            </div>
          </div>

          <span className="hunter-float-chip hunter-chip-one">✦ {profile.mbti}</span>
          <span className="hunter-float-chip hunter-chip-two">✧ {profile.growth}</span>
        </div>
      </section>

      <section className="hunter-missions" aria-label="Your career missions">
        <div className="hunter-section-heading">
          <div>
            <span>THE HUNTER'S PATH</span>
            <h2>Small quests. Your kind of growth.</h2>
          </div>
          <strong>{completedCount} / {journeyQuests.length} CLEARED</strong>
        </div>
        <div className="hunter-mission-list">
          {journeyQuests.map((quest, index) => {
            const isComplete = completedQuests.includes(quest.id)
            const action = {
              'Character sheet': onStart,
              'Skill tree': onSkill,
              FAQs: onFaq,
            }[quest.page]
            return (
              <article
                className={`hunter-mission${isComplete ? ' cleared' : ''}${quest.id === nextQuest?.id ? ' recommended' : ''}`}
                key={quest.id}
              >
                <div className="hunter-mission-icon" aria-hidden="true">
                  {isComplete ? '✓' : quest.icon}
                </div>
                <div className="hunter-mission-copy">
                  <span>MISSION 0{index + 1}{isComplete ? ' · CLEARED' : ''}</span>
                  <h3>{quest.title}</h3>
                  <p>{quest.description}</p>
                </div>
                <div className="hunter-mission-action">
                  <strong>{isComplete ? 'CLAIMED' : `+${quest.reward} XP`}</strong>
                  <button type="button" onClick={action}>
                    {isComplete ? 'Revisit' : 'Begin mission'} <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
        <p className="hunter-xp-note">
          XP is saved only on this device when you explore a page. It reflects
          participation in this tool, not your skills, performance, or career potential.
        </p>
      </section>

      <section className="hunter-guild-note">
        <span aria-hidden="true">✦</span>
        <div>
          <small>THE GUILD'S PROMISE</small>
          <h2>You are the protagonist. Your choices lead.</h2>
          <p>
            AI can assist with the busywork; your judgment, creativity, and care
            shape what comes next. This journey is for exploration—not prediction
            or decisions about your future.
          </p>
        </div>
      </section>
    </div>
  )
}
