import { useRef, useState } from 'react'
import AnimeAvatar from '../components/AnimeAvatar.jsx'
import CharacterSheet from './CharacterSheet.jsx'

export default function ManagerCharacterSheet({ employees, initialProfile }) {
  const [query, setQuery] = useState('')
  const [managerName, setManagerName] = useState('')
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(initialProfile.id)
  const [selectedProfile, setSelectedProfile] = useState(initialProfile)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileError, setProfileError] = useState('')
  const profileRequestId = useRef(0)
  const managers = [...new Set(employees.map((employee) => employee.manager))]
    .filter(Boolean)
    .sort((left, right) => left.localeCompare(right))
  const normalizedQuery = query.trim().toLowerCase()
  const filteredEmployees = employees.filter((employee) => {
    const matchesManager = !managerName || employee.manager === managerName
    const searchableText = [
      employee.name,
      employee.id,
      employee.role,
      employee.department,
    ].join(' ').toLowerCase()
    return matchesManager && searchableText.includes(normalizedQuery)
  })
  const selectedEmployee = filteredEmployees.find(
    (employee) => employee.id === selectedEmployeeId,
  )

  const selectEmployee = async (employeeId) => {
    setSelectedEmployeeId(employeeId)
    setProfileError('')
    if (employeeId === selectedProfile.id) {
      profileRequestId.current += 1
      setProfileLoading(false)
      return
    }
    const requestId = profileRequestId.current + 1
    profileRequestId.current = requestId
    setProfileLoading(true)
    try {
      const response = await fetch(`/api/profile/${encodeURIComponent(employeeId)}`)
      if (!response.ok) throw new Error(`API returned ${response.status}`)
      const profile = await response.json()
      if (requestId === profileRequestId.current) setSelectedProfile(profile)
    } catch (reason) {
      if (requestId === profileRequestId.current) {
        setProfileError(
          reason instanceof Error ? reason.message : 'Could not load employee profile',
        )
      }
    } finally {
      if (requestId === profileRequestId.current) setProfileLoading(false)
    }
  }

  return (
    <section className="manager-character-workspace">
      <aside className="profile-panel employee-directory">
        <div className="panel-heading">
          <div>
            <div className="section-kicker">EMPLOYEE ROSTER</div>
            <h2>Character sheets</h2>
          </div>
          <span className="panel-tag">{filteredEmployees.length} profiles</span>
        </div>
        <label className="directory-field">
          <span>Search employees</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, ID, role, or department"
          />
        </label>
        <label className="directory-field">
          <span>Filter by manager</span>
          <select
            value={managerName}
            onChange={(event) => setManagerName(event.target.value)}
          >
            <option value="">All managers</option>
            {managers.map((manager) => (
              <option key={manager} value={manager}>{manager}</option>
            ))}
          </select>
        </label>
        <div className="employee-directory-results" aria-label="Matching employees">
          {filteredEmployees.map((employee) => (
            <button
              key={employee.id}
              className={`employee-directory-item ${selectedEmployee?.id === employee.id ? 'selected' : ''}`}
              type="button"
              aria-pressed={selectedEmployee?.id === employee.id}
              onClick={() => selectEmployee(employee.id)}
            >
              <span className="employee-directory-avatar">
                {employee.mbti
                  ? <AnimeAvatar mbti={employee.mbti} />
                  : employee.name.charAt(0)}
              </span>
              <span className="employee-directory-copy">
                <strong>{employee.name}</strong>
                <small>{employee.role}</small>
                <small>Manager · {employee.manager}</small>
              </span>
              <span className="employee-directory-level">{employee.level}</span>
            </button>
          ))}
          {filteredEmployees.length === 0 && (
            <p className="directory-empty">No employees match those filters.</p>
          )}
        </div>
      </aside>

      {selectedEmployee && selectedProfile.id === selectedEmployee.id ? (
        <div className="manager-character-profile">
          <CharacterSheet profile={selectedProfile} />
        </div>
      ) : selectedEmployee ? (
        <div className="directory-empty-panel" role={profileError ? 'alert' : 'status'}>
          <span className="section-kicker">
            {profileError ? 'PROFILE ERROR' : profileLoading ? 'LOADING PROFILE' : 'PROFILE'}
          </span>
          <h2>{profileError ? 'Profile unavailable' : 'Loading employee profile…'}</h2>
          {profileError && <p>{profileError}</p>}
        </div>
      ) : filteredEmployees.length ? (
        <div className="directory-empty-panel" role="status">
          <span className="section-kicker">SELECT A PROFILE</span>
          <h2>Choose an employee</h2>
          <p>Select a person from the filtered roster to load their full assessment profile.</p>
        </div>
      ) : (
        <div className="directory-empty-panel">
          <span className="section-kicker">NO MATCHES</span>
          <h2>Try another search</h2>
          <p>Adjust the employee search or choose a different manager.</p>
        </div>
      )}
    </section>
  )
}
