import { useState } from 'react'
import AnimeAvatar from '../components/AnimeAvatar.jsx'
import CharacterSheet from './CharacterSheet.jsx'

export default function ManagerCharacterSheet({ employees }) {
  const [query, setQuery] = useState('')
  const [managerName, setManagerName] = useState('')
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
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
  ) || filteredEmployees[0]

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
              onClick={() => setSelectedEmployeeId(employee.id)}
            >
              <span className="employee-directory-avatar">
                <AnimeAvatar mbti={employee.mbti} />
              </span>
              <span className="employee-directory-copy">
                <strong>{employee.name}</strong>
                <small>{employee.role}</small>
                <small>Manager · {employee.manager}</small>
              </span>
              <span className="employee-directory-mbti">{employee.mbti}</span>
            </button>
          ))}
          {filteredEmployees.length === 0 && (
            <p className="directory-empty">No employees match those filters.</p>
          )}
        </div>
      </aside>

      {selectedEmployee ? (
        <div className="manager-character-profile">
          <CharacterSheet profile={selectedEmployee} />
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
