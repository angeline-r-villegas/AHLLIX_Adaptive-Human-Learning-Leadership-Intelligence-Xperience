export default function FAQ({ persona }) {
  const faqs = persona === 'employee'
    ? [
        ['Will AI replace my job?', 'This app cannot predict job changes and should not be used to judge your job security. AI can assist with some tasks; people still contribute context, judgment, creativity, and relationships. Use this space to explore skills that interest you and discuss practical support with your manager.'],
        ['What is a character sheet?', 'It summarizes selected assessment fields from the demo dataset. It is not a psychological diagnosis.'],
        ['What should I do with my strengths?', 'Use them as conversation starters for choosing stretch assignments and learning opportunities.'],
        ['Can these results determine my career?', 'No. Your manager and organization should use them only as inputs for voluntary development.'],
        ['What does my avatar style mean?', 'The avatar palette and emblem are cosmetic variations based on broad MBTI preference groups. They are not validated measures, predictions, or limits on your development.'],
      ]
    : [
        ['How should manager views be used?', 'Use these synthetic workbook inputs as descriptive summaries and conversation prompts, not as employee rankings or employment decisions.'],
        ['What does manager effectiveness represent?', 'It is the average recorded Manager_Score from the synthetic workbook, on a 0–4 scale. It is descriptive and is not a validated employment measure.'],
        ['Are notebook model results used to score employees?', 'No. The notebooks report cross-validation and fairness-audit results for a synthetic cohort. Their fold models are evaluation artifacts, not deployed predictors; the app does not serve employee-level model scores.'],
        ['What do the readiness labels represent?', 'They are source labels used to evaluate research models at cohort level. They are not a personal verdict, job-fit result, or recommendation.'],
        ['What does an employee avatar style mean?', 'Avatar images are selected by MBTI type for display only. They are not validated traits and should not be used for employment decisions.'],
      ]

  return (
    <>
      <section className="page-heading">
        <div>
          <div className="eyebrow"><span /> FIELD GUIDE</div>
          <h1>Frequently asked questions</h1>
          <p>Clear guidance for using the AHLLIX experience responsibly.</p>
        </div>
      </section>
      <section className="faq-list">
        {faqs.map(([question, answer], index) => (
          <details key={question} open={index === 0}>
            <summary><span>0{index + 1}</span>{question}<b>+</b></summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
    </>
  )
}
