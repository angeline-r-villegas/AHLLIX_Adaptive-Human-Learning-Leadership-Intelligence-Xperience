function Metric({ label, value, note, tone }) {
  return (
    <article className="metric-card">
      <span className={`metric-glyph ${tone}`} aria-hidden="true">◆</span>
      <small>{label}</small>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  )
}

export default function ExecutiveDashboard({ manager }) {
  return (
    <>
      <section className="page-heading">
        <div>
          <div className="eyebrow"><span /> EXECUTIVE DASHBOARD</div>
          <h1>Mortgage workforce snapshot</h1>
          <p>Descriptive summaries of synthetic assessment inputs. No employee-level ML outputs are inferred.</p>
        </div>
      </section>

      <section className="metric-grid">
        <Metric label="SKILL ASSESSMENT COVERAGE" value={`${manager.assessmentCoverage}%`} note={`${manager.rosterCount} synthetic records`} tone="sage" />
        <Metric label="MANAGER COUNT" value={String(manager.managerNames.length)} note="Named manager records" tone="amber" />
        <Metric label="AVG. TECHNICAL SKILLS" value={`${manager.averageTechnicalSkills}`} note="Assessment input · 0–100" tone="lilac" />
        <Metric label="AVG. MANAGER SCORE" value={`${manager.managerEffectiveness.toFixed(2)} / 5`} note="Descriptive assessment average" tone="blue" />
      </section>

      <section className="executive-grid">
        <article className="profile-panel roster-panel">
          <div className="section-kicker">TECHNICAL SKILLS</div>
          <h2>Average by department</h2>
          <div className="roster-bars">
            {manager.skillHeatmap.map((row) => (
              <div key={row.department}>
                <span>{row.department}</span>
                <div><i style={{ width: `${row.technicalSkills}%` }} /></div>
                <strong>{row.technicalSkills}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="profile-panel readiness-panel">
          <div className="section-kicker">CAREER LEVELS</div>
          <h2>Roster composition</h2>
          <div className="readiness-list">
            {manager.careerLevels.map((item) => (
              <div key={item.name}>
                <span>{item.name}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="profile-panel continuity-panel">
          <div className="panel-heading">
            <div><div className="section-kicker">MANAGER ASSESSMENTS</div><h2>By manager</h2></div>
            <span className="risk-summary">{manager.managerSummaries.length} managers</span>
          </div>
          <div className="manager-score-table">
            {manager.managerSummaries.map((summary) => (
              <div key={summary.name}>
                <span><strong>{summary.name}</strong><small>{summary.employeeCount} employees</small></span>
                <span className="manager-score-values">
                  <strong>{summary.effectiveness.toFixed(2)} / 5</strong>
                  <small>{summary.eosFavorability.toFixed(1)}% calibration agreement</small>
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  )
}
