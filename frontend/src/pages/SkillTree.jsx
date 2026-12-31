function RadarChart({ pillars }) {
  const points = pillars.map((pillar, index) => {
    const angle = (Math.PI * 2 * index) / pillars.length - Math.PI / 2
    const radius = (pillar.value / 5) * 96
    return `${150 + Math.cos(angle) * radius},${150 + Math.sin(angle) * radius}`
  }).join(' ')

  return (
    <div className="radar">
      <svg viewBox="0 0 300 300" role="img" aria-label="Profile indicators radar chart">
        {[48, 96, 144, 192].map((radius) => (
          <circle key={radius} cx="150" cy="150" r={radius / 2} fill="none" stroke="#e6eadf" />
        ))}
        <polygon points={points} fill="#9bb78a55" stroke="#718d62" strokeWidth="3" />
        {pillars.map((pillar, index) => {
          const angle = (Math.PI * 2 * index) / pillars.length - Math.PI / 2
          const x = 150 + Math.cos(angle) * 132
          const y = 150 + Math.sin(angle) * 132
          return (
            <g key={pillar.name}>
              <circle cx={150 + Math.cos(angle) * ((pillar.value / 5) * 96)} cy={150 + Math.sin(angle) * ((pillar.value / 5) * 96)} r="5" fill="#718d62" />
              <text x={x} y={y} textAnchor="middle" dominantBaseline="middle">{pillar.name}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default function SkillTree({ profile }) {
  return (
    <>
      <section className="page-heading">
        <div>
          <div className="eyebrow"><span /> SKILL TREE</div>
          <h1>Choose what you want to grow</h1>
          <p>Your strengths are a starting point. Pick learning goals that fit your interests and the work you want to do.</p>
        </div>
        <div className="skill-currency">
          <span>◆</span>
          <strong>3 SKILL POINTS</strong>
        </div>
      </section>

      <section className="skill-layout">
        <article className="radar-panel">
          <RadarChart pillars={profile.pillars} />
        </article>
        <article className="career-panel">
          <div className="section-kicker">CAREER COMPASS</div>
          <h2>Build from {profile.strongest}</h2>
          <p>
            Your current profile highlights <strong>{profile.strongest}</strong>.
            If it fits your goals, explore <strong>{profile.growth}</strong> next.
          </p>
          <div className="compass-route">
            <span className="route-dot done">1</span>
            <i />
            <span className="route-dot active">2</span>
            <i />
            <span className="route-dot">3</span>
          </div>
          <div className="route-labels">
            <span><small>NOW</small><strong>Assess</strong></span>
            <span><small>NEXT</small><strong>Practice</strong></span>
            <span><small>FUTURE</small><strong>Lead</strong></span>
          </div>
        </article>
      </section>
    </>
  )
}
