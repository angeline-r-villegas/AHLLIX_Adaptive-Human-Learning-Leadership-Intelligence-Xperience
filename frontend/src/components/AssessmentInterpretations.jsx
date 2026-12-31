function highestScore(scores) {
  return scores.reduce((highest, score) =>
    score.value > highest.value ? score : highest,
  )
}

function lowestScore(scores) {
  return scores.reduce((lowest, score) =>
    score.value < lowest.value ? score : lowest,
  )
}

function formatAssessmentScore(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}

function AssessmentScores({ scores, compareValues = false }) {
  return (
    <div className="assessment-score-list">
      {scores.map((score) => {
        const sameScaleScores = scores.filter(
          (item) => item.maximum === score.maximum,
        )
        const highest = highestScore(sameScaleScores)
        const lowest = lowestScore(sameScaleScores)
        let comparison = 'Recorded assessment result'

        if (compareValues && highest.value !== lowest.value) {
          if (score.value === highest.value) comparison = 'Highest in this assessment'
          else if (score.value === lowest.value) comparison = 'Lowest in this assessment'
        }

        return (
          <div className="assessment-score-row" key={score.label}>
            <div className="assessment-score-heading">
              <strong>{score.label}</strong>
              <span>
                {formatAssessmentScore(score.value)}
                {score.maximum === 100 ? '%' : ` / ${score.maximum}`}
              </span>
            </div>
            <div
              className="assessment-score-track"
              role="meter"
              aria-label={score.label}
              aria-valuemin="0"
              aria-valuemax={score.maximum}
              aria-valuenow={score.value}
            >
              <i
                style={{
                  width: `${Math.max(0, Math.min(100, (score.value / score.maximum) * 100))}%`,
                }}
              />
            </div>
            <small>{comparison}</small>
          </div>
        )
      })}
    </div>
  )
}

function AssessmentCard({ number, title, summary, interpretation, children }) {
  return (
    <details className="assessment-card">
      <summary>
        <span className="assessment-number">{number}</span>
        <span className="assessment-card-title">
          <strong>{title}</strong>
          <small>{summary}</small>
        </span>
        <span className="assessment-toggle" aria-hidden="true">+</span>
      </summary>
      <div className="assessment-detail-content">
        <p className="assessment-interpretation">{interpretation}</p>
        {children}
      </div>
    </details>
  )
}

export default function AssessmentInterpretations({ profile }) {
  const results = profile.assessmentResults
  const topPillar = highestScore(profile.pillars)
  const lowestPillar = lowestScore(profile.pillars)
  const technicalScores = [
    ...results.technicalSkills,
    { label: 'Mortgage compliance', value: profile.mortgageCompliance, maximum: 100 },
  ]
  const topTechnical = highestScore(technicalScores)
  const lowTechnical = lowestScore(technicalScores)
  const gritFacet = highestScore(results.gritDimensions)
  const topManagerIndicator = highestScore(
    results.managerExperience.filter((score) => score.maximum === 5),
  )
  const managerFavorability = results.managerExperience.find(
    (score) => score.label === 'Calibration agreement',
  ) || { label: 'Calibration agreement', value: 0, maximum: 100 }

  return (
    <section className="assessment-interpretations">
      <div className="assessment-section-heading">
        <div>
          <div className="eyebrow"><span /> ASSESSMENT GUIDE</div>
          <h2>Understanding your results</h2>
          <p>
            Expand an assessment for its recorded scores and a cautious,
            descriptive interpretation. These are synthetic inputs, not
            diagnoses, rankings, or employment predictions.
          </p>
        </div>
        <span className="panel-tag">7 assessments</span>
      </div>

      <div className="assessment-card-list">
        <AssessmentCard
          number="01"
          title="Technical & compliance skills"
          summary={`Highest recorded: ${topTechnical.label} · ${formatAssessmentScore(topTechnical.value)}%`}
          interpretation={`Among the technical and compliance assessment inputs, ${topTechnical.label} is highest and ${lowTechnical.label} is lowest for this profile. The workbook provides no validated pass mark or role benchmark, so use these differences as optional learning discussion points, not as a judgment of overall ability.`}
        >
          <p className="assessment-context">Technology stack: {profile.primaryTechStack || 'Not provided'}</p>
          <AssessmentScores scores={technicalScores} compareValues />
        </AssessmentCard>

        <AssessmentCard
          number="02"
          title="MBTI preferences"
          summary={`Recorded type: ${profile.mbti}`}
          interpretation={`The workbook records ${profile.mbti} and the four questionnaire outputs below. MBTI is a preference framework, not a diagnosis, measure of skill, or limit on which roles or tasks someone can do.`}
        >
          <AssessmentScores scores={results.mbtiPreferences} />
        </AssessmentCard>

        <AssessmentCard
          number="03"
          title="Love language"
          summary={`Primary: ${profile.loveLanguages[0] || 'Not provided'} · Secondary: ${profile.loveLanguages[1] || 'Not provided'}`}
          interpretation="These are reported communication and recognition preferences in this synthetic assessment. They can support a voluntary conversation about how someone prefers to receive appreciation; they are not fixed needs or instructions for colleagues."
        >
          <AssessmentScores scores={results.loveLanguageScores} compareValues />
        </AssessmentCard>

        <AssessmentCard
          number="04"
          title="Grit"
          summary={`Overall score: ${formatAssessmentScore(profile.grit)} / 5 · Higher facet: ${gritFacet.label}`}
          interpretation="The overall and facet scores are self-report inputs about persistence. Differences can be useful reflection prompts, but they do not predict performance, potential, or how someone will respond to a particular situation."
        >
          <AssessmentScores scores={results.gritDimensions} compareValues />
        </AssessmentCard>

        <AssessmentCard
          number="05"
          title="StrengthsFinder"
          summary={`Top themes: ${profile.strengths.slice(0, 3).join(' · ')}`}
          interpretation="The workbook lists these five themes and reports scores across four domains. Treat them as possible ways to describe preferred activities—not objective capability ratings or a complete picture of this employee."
        >
          <ol className="assessment-strengths">
            {profile.strengths.map((strength) => <li key={strength}>{strength}</li>)}
          </ol>
          <AssessmentScores scores={results.strengthDomains} compareValues />
        </AssessmentCard>

        <AssessmentCard
          number="06"
          title="Future-of-work skills"
          summary={`Highest recorded: ${topPillar.name} · Lowest: ${lowestPillar.name}`}
          interpretation={`These four 1–5 scores are assessment inputs. ${topPillar.name} is highest and ${lowestPillar.name} is lowest within this profile; this comparison is not a readiness verdict. The composite and self-assessed average below are workbook fields, not validated predictions.`}
        >
          <AssessmentScores
            scores={profile.pillars.map((pillar) => ({
              label: pillar.name,
              value: pillar.value,
              maximum: 5,
            }))}
            compareValues
          />
          <div className="assessment-composite-scores">
            <AssessmentScores
              scores={[
                { label: 'Profile composite', value: profile.composite, maximum: 5 },
                { label: 'Self-assessed average', value: profile.selfAssessedAverage, maximum: 5 },
              ]}
            />
          </div>
        </AssessmentCard>

        <AssessmentCard
          number="07"
          title="Manager experience"
          summary={`Manager indicator: ${formatAssessmentScore(topManagerIndicator.value)} / 5 · Calibration agreement: ${formatAssessmentScore(managerFavorability.value)}%`}
          interpretation="These synthetic responses describe recorded perceptions of manager experience. They are not independently verified ratings of a manager or employee and should only prompt contextual, human-led conversations—not rankings or employment decisions."
        >
          <AssessmentScores scores={results.managerExperience} compareValues />
        </AssessmentCard>
      </div>
    </section>
  )
}
