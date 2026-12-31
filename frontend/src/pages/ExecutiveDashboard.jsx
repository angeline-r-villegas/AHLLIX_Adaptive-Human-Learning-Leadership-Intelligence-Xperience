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

function formatMetric(value, digits = 3) {
  return Number(value || 0).toFixed(digits)
}

function ChampionCard({ title, champion, metrics }) {
  return (
    <article className="profile-panel model-champion-card">
      <div className="section-kicker">{title}</div>
      <h2>{champion?.Model || 'Unavailable'}</h2>
      {metrics.map(([label, value]) => (
        <div className="model-metric-row" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </article>
  )
}

export default function ExecutiveDashboard({ manager, analytics }) {
  const classification = analytics?.manifest?.champions?.classification || []
  const regression = analytics?.manifest?.champions?.regression?.[0]
  const audit = analytics?.audit || {}
  const calibration = classification.find(
    (item) => item.Target === 'Calibration_Risk_Label',
  )
  const readiness = classification.find(
    (item) => item.Target === 'High_Readiness_Label',
  )
  const confusion = audit.confusion_matrix || {}
  const flaggedGroups = audit.flagged_groups || []
  const mitigations = audit.mitigations || []
  const cohort = manager.cohortSummary

  return (
    <>
      <section className="page-heading">
        <div>
          <div className="eyebrow"><span /> EXECUTIVE DASHBOARD · V4 COHORT</div>
          <h1>Workforce research snapshot</h1>
          <p>Descriptive summaries and notebook evaluation results for a synthetic, multi-industry cohort.</p>
        </div>
      </section>

      <section className="metric-grid">
        <Metric label="COHORT SIZE" value={String(manager.rosterCount)} note={`${cohort.industryCount} synthetic industry segments`} tone="sage" />
        <Metric label="MANAGER COUNT" value={String(manager.managerNames.length)} note="Named manager records" tone="amber" />
        <Metric label="HIGH-READINESS LABELS" value={`${cohort.highReadinessLabels} / ${manager.rosterCount}`} note="Source cohort labels; not predictions" tone="lilac" />
        <Metric label="CALIBRATION-RISK LABELS" value={`${cohort.calibrationRiskLabels} / ${manager.rosterCount}`} note="Source cohort labels; not predictions" tone="blue" />
      </section>

      <section className="profile-panel model-caveat" role="note">
        <strong>Evaluation only — no employee-level model scores are served.</strong>
        <p>
          Notebook models were evaluated with out-of-fold predictions. The
          calibration-risk champion has weak discrimination and a large
          train-to-validation gap; these results are not suitable for employee
          ranking or employment decisions.
        </p>
      </section>

      <section className="model-champion-grid">
        <ChampionCard
          title="CALIBRATION-RISK CLASSIFIER · HISTGBM"
          champion={calibration}
          metrics={[
            ['OOF PR-AUC', formatMetric(calibration?.OOF_PR_AUC)],
            ['OOF ROC-AUC', formatMetric(calibration?.OOF_ROC_AUC)],
            ['Calibrated Brier', formatMetric(calibration?.OOF_Brier_Cal)],
            ['Mean PR-AUC overfit gap', formatMetric(audit.mean_overfit_gap_pr_auc)],
          ]}
        />
        <ChampionCard
          title="HIGH-READINESS CLASSIFIER"
          champion={readiness}
          metrics={[
            ['OOF PR-AUC', formatMetric(readiness?.OOF_PR_AUC)],
            ['OOF ROC-AUC', formatMetric(readiness?.OOF_ROC_AUC)],
            ['Fold-threshold macro F1', formatMetric(readiness?.OOF_Macro_F1_FoldThr)],
            ['Calibrated Brier', formatMetric(readiness?.OOF_Brier_Cal)],
          ]}
        />
        <ChampionCard
          title="READINESS COMPOSITE REGRESSOR"
          champion={regression}
          metrics={[
            ['OOF RMSE', formatMetric(regression?.OOF_RMSE)],
            ['OOF MAE', formatMetric(regression?.OOF_MAE)],
            ['OOF R²', formatMetric(regression?.OOF_R2)],
            ['Mean composite target', formatMetric(cohort.meanReadinessComposite, 2)],
          ]}
        />
      </section>

      <section className="executive-grid executive-audit-grid">
        <article className="profile-panel readiness-panel">
          <div className="section-kicker">CALIBRATION-RISK AUDIT</div>
          <h2>Out-of-fold confusion counts</h2>
          <div className="readiness-list">
            <div><span>True negatives</span><strong>{confusion.tn}</strong></div>
            <div><span>False positives</span><strong>{confusion.fp}</strong></div>
            <div><span>False negatives</span><strong>{confusion.fn}</strong></div>
            <div><span>True positives</span><strong>{confusion.tp}</strong></div>
          </div>
          <p className="model-footnote">The notebook threshold produced many false positives; this is an audit diagnostic, not a live scoring result.</p>
        </article>

        <article className="profile-panel">
          <div className="panel-heading">
            <div><div className="section-kicker">FAIRNESS AUDIT</div><h2>Groups flagged for mitigation</h2></div>
            <span className="risk-summary">{flaggedGroups.length} groups</span>
          </div>
          <div className="fairness-table">
            <div className="fairness-table-header">
              <span>Group</span><span>DPD</span><span>DIR</span><span>EO gap</span><span>ECE</span>
            </div>
            {flaggedGroups.map((item) => (
              <div key={`${item.Group_Attribute}-${item.Group}`}>
                <span>{item.Group_Attribute}: {item.Group}</span>
                <span>{formatMetric(item.DPD, 2)}</span>
                <span>{formatMetric(item.DIR, 2)}</span>
                <span>{formatMetric(item.Equalized_Odds_Gap, 2)}</span>
                <span>{formatMetric(item.ECE, 3)}</span>
              </div>
            ))}
            {flaggedGroups.length === 0 && <p>No groups were flagged in the audit artifact.</p>}
          </div>
          <p className="model-footnote">DPD: demographic parity difference · DIR: disparate impact ratio · EO gap: equalized-odds gap · ECE: calibration error.</p>
        </article>
      </section>

      <section className="profile-panel mitigation-panel">
        <div className="panel-heading">
          <div><div className="section-kicker">NOTEBOOK MITIGATIONS</div><h2>Governance actions</h2></div>
          <span className="panel-tag">{mitigations.length} controls</span>
        </div>
        <div className="mitigation-list">
          {mitigations.map((item) => (
            <article key={item.Risk}>
              <strong>{item.Risk}</strong>
              <span><b>Trigger:</b> {item.Trigger}</span>
              <span><b>Action:</b> {item.Action}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="executive-grid executive-workforce-grid">
        <article className="profile-panel roster-panel">
          <div className="section-kicker">TECHNICAL SKILLS</div>
          <h2>Average assessment input by department</h2>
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
          <div className="section-kicker">JOB GRADE</div>
          <h2>Cohort composition</h2>
          <div className="readiness-list">
            {manager.careerLevels.map((item) => (
              <div key={item.name}>
                <span>{item.name}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  )
}
