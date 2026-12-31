export default function ManagerLanding({ manager, onOpen, onDashboard, onProfile }) {
  return (
    <div className="journey-page">
      <section className="hero-panel manager-hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> MANAGER CHAPTER · LEAD</div>
          <h1>Turn insight into <em>intentional growth.</em></h1>
          <p>Explore assessment inputs and manager feedback across a synthetic, multi-industry v4 cohort.</p>
          <button type="button" className="primary-button" onClick={onOpen}>
            Open manager console <span>→</span>
          </button>
        </div>
        <div className="manager-hero-metrics">
          <div><small>ROSTER</small><strong>{manager.rosterCount}</strong></div>
          <div><small>COVERAGE</small><strong>{manager.assessmentCoverage}%</strong></div>
          <div><small>AVG. MANAGER RATING</small><strong>{manager.managerEffectiveness.toFixed(2)} / 4</strong></div>
        </div>
      </section>

      <section className="quest-grid manager-quests">
        <article>
          <span className="quest-number">01</span>
          <div className="quest-icon amber">⌘</div>
          <h2>Manager console</h2>
          <p>Review department skill-assessment averages and recorded manager ratings.</p>
          <button type="button" className="quest-open-button" onClick={onOpen}>Open quest <span>→</span></button>
        </article>
        <article>
          <span className="quest-number">02</span>
          <div className="quest-icon sage">▦</div>
          <h2>Executive dashboard</h2>
          <p>Explore cohort summaries and notebook-only model evaluation and fairness findings.</p>
          <button type="button" className="quest-open-button" onClick={onDashboard}>Open quest <span>→</span></button>
        </article>
        <article>
          <span className="quest-number">03</span>
          <div className="quest-icon lilac">◆</div>
          <h2>Character sheet</h2>
          <p>Search employee character sheets and filter the roster by manager.</p>
          <button type="button" className="quest-open-button" onClick={onProfile}>Open quest <span>→</span></button>
        </article>
      </section>
    </div>
  )
}
