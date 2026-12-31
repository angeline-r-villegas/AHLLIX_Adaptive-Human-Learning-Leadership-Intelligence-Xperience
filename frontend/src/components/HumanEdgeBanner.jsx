const HUMAN_PILLARS = [
  {
    badge: 'YOUR HUMAN EDGE',
    title: 'Judgment, Empathy & Context',
    description:
      'Knowing why a teammate is stuck, reading the room with a client, and deciding what actually matters are irreplaceably yours.',
    accent: 'human',
  },
  {
    badge: 'YOUR OPTIONAL COMPANION',
    title: 'AI Handles the Repetitive Grind',
    description:
      'Let AI summarize messy notes, draft boilerplate, or organize raw data—so you spend less time on busywork and more time on craft.',
    accent: 'companion',
  },
]

const SAFETY_GUARANTEES = [
  'Private sandbox — nothing here evaluates your performance',
  '100% opt-in pacing — explore at your own speed',
  'You stay in the driver’s seat of every career choice',
]

export default function HumanEdgeBanner() {
  return (
    <section className="guild-charter" aria-label="People-first AI pledge">
      <div className="charter-header">
        <span className="charter-crest" aria-hidden="true">
          🧭
        </span>
        <div>
          <small>THE GUILD CHARTER · YOUR WORK, YOUR CHOICES</small>
          <h2>AI is gear in your pack—never the hero of your story.</h2>
          <p>
            New tools can feel overwhelming when nobody explains where you fit in.
            Here is our promise: this quest exists to lighten your workload and expand
            your creative reach, never to judge, score, or replace you.
          </p>
        </div>
      </div>

      <div className="charter-comparison">
        {HUMAN_PILLARS.map((pillar) => (
          <article key={pillar.title} className={`pillar-card ${pillar.accent}`}>
            <small>{pillar.badge}</small>
            <h3>{pillar.title}</h3>
            <p>{pillar.description}</p>
          </article>
        ))}
      </div>

      <ul className="safety-pledges" aria-label="Psychological safety guarantees">
        {SAFETY_GUARANTEES.map((pledge) => (
          <li key={pledge}>
            <span className="pledge-check" aria-hidden="true">
              ✓
            </span>
            <span>{pledge}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
