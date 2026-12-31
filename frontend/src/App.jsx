import { useEffect, useState } from 'react'
import './App.css'
import AvatarWorkshop from './components/AvatarWorkshop.jsx'
import ExecutiveDashboard from './pages/ExecutiveDashboard.jsx'
import FAQ from './pages/FAQ.jsx'
import Intro from './pages/Intro.jsx'
import EmployeeCharacterSheet from './pages/EmployeeCharacterSheet.jsx'
import ManagerCharacterSheet from './pages/ManagerCharacterSheet.jsx'
import ManagerConsole from './pages/ManagerConsole.jsx'
import ManagerLanding from './pages/ManagerLanding.jsx'
import SkillTree from './pages/SkillTree.jsx'
import { getJourneyRank, journeyQuests } from './utils/journeyProgress.js'
import { getAvatarThemeKey } from './utils/avatar.js'

const employeePages = [
  'Start your journey',
  'Character sheet',
  'Skill tree',
  'FAQs',
]

const managerPages = [
  'Start your journey',
  'Character sheet',
  'Manager console',
  'Executive dashboard',
  'FAQs',
]

export default function App() {
  const [persona, setPersona] = useState('employee')
  const [realm, setRealm] = useState('aetherfall')
  const [avatarStyle, setAvatarStyle] = useState(
    () => window.localStorage.getItem('ahllix-avatar-style')
      || window.localStorage.getItem('halice-avatar-style')
      || window.localStorage.getItem('alice-avatar-style')
      || window.localStorage.getItem('haime-avatar-style')
      || '',
  )
  const [avatarWorkshopOpen, setAvatarWorkshopOpen] = useState(false)
  const [employeePage, setEmployeePage] = useState('Start your journey')
  const [managerPage, setManagerPage] = useState('Start your journey')
  const [completedQuests, setCompletedQuests] = useState(() => {
    const savedQuests = window.localStorage.getItem('ahllix-journey-quests')
    if (!savedQuests) return []
    return savedQuests.split(',').filter((id) =>
      journeyQuests.some((quest) => quest.id === id),
    )
  })
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const journeyExperience = journeyQuests.reduce(
    (total, quest) => total + (completedQuests.includes(quest.id) ? quest.reward : 0),
    0,
  )
  const journeyRank = getJourneyRank(journeyExperience)

  useEffect(() => {
    fetch('/api/experience')
      .then((response) => {
        if (!response.ok) throw new Error(`API returned ${response.status}`)
        return response.json()
      })
      .then(setData)
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : 'Could not load data'),
      )
  }, [])

  useEffect(() => {
    window.localStorage.setItem('ahllix-journey-quests', completedQuests.join(','))
  }, [completedQuests])

  useEffect(() => {
    if (avatarStyle) {
      window.localStorage.setItem('ahllix-avatar-style', avatarStyle)
      window.localStorage.removeItem('halice-avatar-style')
      window.localStorage.removeItem('alice-avatar-style')
      window.localStorage.removeItem('haime-avatar-style')
    } else {
      window.localStorage.removeItem('ahllix-avatar-style')
      window.localStorage.removeItem('halice-avatar-style')
      window.localStorage.removeItem('alice-avatar-style')
      window.localStorage.removeItem('haime-avatar-style')
    }
  }, [avatarStyle])

  const pages = persona === 'employee' ? employeePages : managerPages
  const currentPage = persona === 'employee' ? employeePage : managerPage
  const avatarThemeKey = avatarStyle || getAvatarThemeKey(data?.employee?.mbti)

  const navigate = (page) => {
    if (persona === 'employee') {
      const quest = journeyQuests.find((item) => item.page === page)
      if (quest) {
        setCompletedQuests((completed) =>
          completed.includes(quest.id) ? completed : [...completed, quest.id],
        )
      }
      setEmployeePage(page)
    } else {
      setManagerPage(page)
    }
  }

  return (
    <div className={`app-shell realm-${realm}`}>
      <aside className="sidebar">
        <button
          className="brand"
          onClick={() => navigate('Start your journey')}
          type="button"
        >
          <span className="brand-glyph" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none">
              <rect width="64" height="64" rx="16" fill="#D4E7A9"/>
              <path d="M16 48L32 16L48 48M22 36H42" stroke="#263629" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="16" cy="48" r="5" fill="#263629"/>
              <circle cx="32" cy="16" r="5" fill="#263629"/>
              <circle cx="48" cy="48" r="5" fill="#263629"/>
              <circle cx="32" cy="36" r="4" fill="#D4E7A9" stroke="#263629" stroke-width="2"/>
            </svg>
          </span>
          <span className="brand-copy">
            <strong>AHLLIX</strong>
            <small>ADAPTIVE HUMAN LEADERSHIP &amp; LEARNING INTELLIGENCE EXCHANGE</small>
          </span>
        </button>

        <div className="persona-switch" aria-label="Choose view">
          <button
            type="button"
            className={persona === 'employee' ? 'active' : ''}
            onClick={() => setPersona('employee')}
          >
            Employee
          </button>
          <button
            type="button"
            className={persona === 'manager' ? 'active' : ''}
            onClick={() => setPersona('manager')}
          >
            Manager
          </button>
        </div>

        <div className="nav-caption">
          {persona === 'employee' ? 'YOUR JOURNEY' : 'LEADERSHIP SPACE'}
        </div>
        <nav className="main-nav" aria-label="Main navigation">
          {pages.map((item, index) => (
            <button
              type="button"
              key={item}
              className={currentPage === item ? 'nav-item active' : 'nav-item'}
              onClick={() => navigate(item)}
            >
              <span className="nav-icon" aria-hidden="true">
                {persona === 'employee'
                  ? ['Ⅰ', 'Ⅱ', 'Ⅲ', '?'][index]
                  : ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', '?'][index]}
              </span>
              {item}
              {currentPage === item && <span className="nav-current" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="quest-status">
            <span className="quest-orb" />
            <span>
              <strong>
                {persona === 'employee'
                  ? `${completedQuests.length} / ${journeyQuests.length} missions cleared`
                  : 'Leadership space ready'}
              </strong>
              <small>
                {persona === 'employee'
                  ? `${journeyRank.current}-rank hunter · ${journeyExperience} XP`
                  : 'Local sample workspace'}
              </small>
            </span>
          </div>
          <div className="profile-chip">
            <span className="profile-avatar">
              {persona === 'employee' ? data?.employee.name.charAt(0) || 'E' : 'M'}
            </span>
            <span>
              <strong>{persona === 'employee' ? data?.employee.name || 'Employee' : 'Manager workspace'}</strong>
              <small>{persona === 'employee' ? `${journeyRank.current}-rank hunter` : `${data?.manager.managerNames.length || 0} managers`}</small>
            </span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>AHLLIX</span><span>/</span><strong>{currentPage}</strong>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className="help-button"
              onClick={() => navigate('FAQs')}
            >
              Need guidance?
            </button>
            <label className="realm-picker">
              <span>REALM SKIN</span>
              <select value={realm} onChange={(event) => setRealm(event.target.value)}>
                <option value="aetherfall">Aetherfall</option>
                <option value="moonveil">Moonveil</option>
                <option value="emberwild">Emberwild</option>
                <option value="tideglass">Tideglass</option>
              </select>
            </label>
            <div className="xp-hud" aria-label="Character level and experience">
              <span className="xp-avatar">
                {persona === 'employee' ? data?.employee.name.charAt(0) || 'E' : 'M'}
              </span>
              <span>
                <small>{persona === 'employee' ? `CAREER CLASS · ${data?.employee.level || '—'}` : 'TEAM ROSTER'}</small>
                <strong>{persona === 'employee' ? `${journeyRank.current}-RANK HUNTER` : `${data?.manager.rosterCount || 0} EMPLOYEES`}</strong>
              </span>
              <div className="xp-track">
                <i
                  style={{
                    width: `${persona === 'employee'
                      ? journeyRank.progress
                      : data?.manager.assessmentCoverage || 0}%`,
                  }}
                />
              </div>
              <b>
                {persona === 'employee'
                  ? `${journeyExperience} XP`
                  : `${data?.manager.managerNames.length || 0} managers`}
              </b>
            </div>
          </div>
        </header>

        <div className="page-content">
          {error && (
            <div className="error-banner" role="alert">
              Could not load the journey: {error}
            </div>
          )}
          {!data && !error && (
            <div className="loading-state">Preparing your character sheet…</div>
          )}
          {data && persona === 'employee' && (
            <>
              {employeePage === 'Start your journey' && (
                <Intro
                  profile={data.employee}
                  avatarThemeKey={avatarThemeKey}
                  completedQuests={completedQuests}
                  journeyRank={journeyRank}
                  onCustomize={() => setAvatarWorkshopOpen(true)}
                  onStart={() => navigate('Character sheet')}
                  onSkill={() => navigate('Skill tree')}
                  onFaq={() => navigate('FAQs')}
                />
              )}
              {employeePage === 'Character sheet' && (
                <EmployeeCharacterSheet
                  profile={data.employee}
                  avatarThemeKey={avatarThemeKey}
                  onCustomize={() => setAvatarWorkshopOpen(true)}
                />
              )}
              {employeePage === 'Skill tree' && <SkillTree profile={data.employee} />}
              {employeePage === 'FAQs' && <FAQ persona="employee" />}
            </>
          )}
          {data && persona === 'manager' && (
            <>
              {managerPage === 'Start your journey' && (
                <ManagerLanding
                  manager={data.manager}
                  onOpen={() => setManagerPage('Manager console')}
                  onDashboard={() => setManagerPage('Executive dashboard')}
                  onProfile={() => setManagerPage('Character sheet')}
                />
              )}
              {managerPage === 'Character sheet' && (
                <ManagerCharacterSheet
                  employees={data.employees}
                  initialProfile={data.employee}
                />
              )}
              {managerPage === 'Manager console' && <ManagerConsole manager={data.manager} />}
              {managerPage === 'Executive dashboard' && (
                <ExecutiveDashboard
                  manager={data.manager}
                  analytics={data.analytics}
                />
              )}
              {managerPage === 'FAQs' && <FAQ persona="manager" />}
            </>
          )}
          {avatarWorkshopOpen && data && (
            <AvatarWorkshop
              profile={data.employee}
              selectedTheme={avatarThemeKey}
              onSelect={setAvatarStyle}
              onClose={() => setAvatarWorkshopOpen(false)}
            />
          )}
        </div>
      </main>
    </div>
  )
}
