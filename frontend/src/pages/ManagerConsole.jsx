export default function ManagerConsole({ manager }) {
  return (
    <>
      <section className="page-heading">
        <div>
          <div className="eyebrow"><span /> MANAGER CONSOLE</div>
          <h1>Lead the development journey</h1>
          <p>Explore descriptive assessment inputs across the synthetic v4 cohort.</p>
        </div>
        <div className="profile-level"><span>{manager.managerEffectiveness.toFixed(2)} / 4</span><small>AVERAGE MANAGER RATING</small></div>
      </section>

      <section className="console-grid">
        <article className="profile-panel heatmap-panel">
          <div className="panel-heading">
            <div><div className="section-kicker">SKILL ASSESSMENTS</div><h2>Scores by department</h2></div>
            <span className="panel-tag">Assessment averages · 0–100</span>
          </div>
          <div className="department-score-list">
            {manager.skillHeatmap.map((row) => (
              <div className="department-score-row" key={row.department}>
                <strong>{row.department}</strong>
                <div className="department-score-bars">
                  <span>
                    Technical
                    <i><b style={{ width: `${row.technicalSkills}%` }} /></i>
                    <strong>{row.technicalSkills}</strong>
                  </span>
                  <span>
                    Mortgage AI task rating
                    <i><b style={{ width: `${row.mortgageCompliance}%` }} /></i>
                    <strong>{row.mortgageCompliance}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="profile-panel eos-panel">
          <div className="section-kicker">MANAGER ASSESSMENT</div>
          <div className="score-ring" style={{ '--score': `${manager.managerEffectiveness / 4 * 360}deg` }}>
            <span>{manager.managerEffectiveness.toFixed(2)}<small>/4</small></span>
          </div>
          <h2>Observed average</h2>
          <p>Average recorded manager rating on the workbook’s 0–4 scale; descriptive only.</p>
        </article>
      </section>

      <section className="profile-panel plan-panel">
        <div className="panel-heading">
          <div><div className="section-kicker">MANAGER ROSTER</div><h2>Team assessment summaries</h2></div>
          <span className="panel-tag">{manager.managerSummaries.length} managers</span>
        </div>
        <div className="manager-summary-list">
          {manager.managerSummaries.map((summary) => (
            <article key={summary.name}>
              <strong>{summary.name}</strong>
              <span>{summary.employeeCount} employees</span>
              <span>{summary.effectiveness.toFixed(2)} / 4 manager rating</span>
              <span>{summary.eosFavorability.toFixed(1)}% calibration agreement</span>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
