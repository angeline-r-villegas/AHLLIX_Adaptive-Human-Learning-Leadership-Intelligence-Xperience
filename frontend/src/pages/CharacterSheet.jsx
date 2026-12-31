import AnimeAvatar from '../components/AnimeAvatar.jsx'
import AssessmentInterpretations from '../components/AssessmentInterpretations.jsx'

function Trait({ label, value, note, tone }) {
  return (
    <div className={`trait ${tone}`}>
      <small>{label}</small>
      <strong>{value}</strong>
      <span>{note}</span>
    </div>
  )
}

export default function CharacterSheet({
  profile,
  employeeView = false,
  avatarThemeKey,
  onCustomize,
}) {
  return (
    <>
      <section className="page-heading">
        <div>
          <div className="eyebrow"><span /> CHARACTER SHEET</div>
          <h1>Your professional profile</h1>
          <p>A practical view of how you think, contribute, and grow.</p>
        </div>
        <div className="profile-level">
          <span>{profile.composite.toFixed(1)}</span>
          <small>PROFILE SNAPSHOT · 0–5</small>
        </div>
      </section>

      <section className="character-layout">
        <article className="character-card-large">
          <div className="portrait portrait-large">
            <AnimeAvatar mbti={profile.mbti} themeKey={avatarThemeKey} />
          </div>
          <div className="character-details">
            <span className="class-tag">{profile.mbti} · {profile.level}</span>
            <span className="avatar-style-chip">
              {profile.mbti} personal avatar
            </span>
            <h2>{profile.name}</h2>
            <p>{profile.role}</p>
            <div className="equipment-strip" aria-label="Character equipment">
              <span><b>MBTI</b>{profile.mbti}</span>
              <span><b>GRIT</b>{profile.grit.toFixed(1)}</span>
              <span><b>CLASS</b>{profile.dominantDomain}</span>
            </div>
            <div className="detail-row">
              <span><small>Department</small><strong>{profile.department}</strong></span>
              <span><small>Tenure</small><strong>{typeof profile.tenure === 'number' ? `${profile.tenure} yrs` : profile.tenure}</strong></span>
              <span><small>Mortgage AI mode</small><strong>{profile.readiness}</strong></span>
              {!employeeView && (
                <span><small>Manager</small><strong>{profile.manager}</strong></span>
              )}
            </div>
            {employeeView && (
              <button
                className="avatar-edit-button character-avatar-edit"
                type="button"
                onClick={onCustomize}
              >
                ✦ Customize your avatar
              </button>
            )}
          </div>
        </article>

        <article className="profile-panel">
          <div className="panel-heading">
            <div><div className="section-kicker">CORE TRAITS</div><h2>Identity signals</h2></div>
          </div>
          <div className="trait-grid">
            <Trait label="MBTI" value={profile.mbti} note="Preferred style" tone="sage" />
            <Trait label="Grit" value={`${profile.grit.toFixed(2)} / 5`} note="Persistence" tone="amber" />
            <Trait label="Love language" value={profile.loveLanguages[0]} note="Primary" tone="lilac" />
            <Trait label="Technical skills" value={`${profile.technicalSkills} / 100`} note="Assessment input" tone="blue" />
            <Trait label="Mortgage AI task rating" value={`${profile.mortgageCompliance} / 100`} note="Manager assessment input" tone="sage" />
          </div>
        </article>
      </section>
      <AssessmentInterpretations profile={profile} />
      <section className="employee-profile-note">
        <strong>AI fluency is a tool skill—not a measure of job security.</strong>
        <p>
          The radar is a snapshot for reflection. It is not a ranking, a job
          replacement forecast, or a requirement to follow a single career path.
        </p>
      </section>

      <section className="sheet-grid">
        <article className="profile-panel strengths-panel">
          <div className="panel-heading">
            <div><div className="section-kicker">STRENGTHSFINDER</div><h2>Your top five strengths</h2></div>
            <span className="panel-tag">{profile.dominantDomain}</span>
          </div>
          <div className="strength-list">
            {profile.strengths.map((strength, index) => (
              <div key={strength}>
                <span className="strength-index">0{index + 1}</span>
                <strong>{strength}</strong>
                <i style={{ width: `${92 - index * 7}%` }} />
              </div>
            ))}
          </div>
        </article>

        <article className="profile-panel growth-panel">
          <div className="section-kicker">DEVELOPMENT DATA</div>
          <h2>{profile.growth}</h2>
          <p>{profile.action}</p>
        </article>
      </section>
      {employeeView && (
        <section className="employee-profile-note">
          <strong>A reflection, not a verdict.</strong>
          <p>
            These sample signals can help you start a conversation about the
            work and learning you want. They do not measure your worth, predict
            whether AI will change your role, or decide your opportunities.
          </p>
        </section>
      )}
    </>
  )
}
