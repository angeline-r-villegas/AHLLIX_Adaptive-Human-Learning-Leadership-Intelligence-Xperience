import { useEffect, useState } from 'react'
import { avatarThemes } from '../data/avatarThemes.js'
import { getAvatarImagePath } from '../utils/avatar.js'
import AnimeAvatar from './AnimeAvatar.jsx'

export default function AvatarWorkshop({ profile, selectedTheme, onSelect, onClose }) {
  const avatarImagePath = getAvatarImagePath(profile.mbti)
  const [imageStatus, setImageStatus] = useState({ path: null, available: false })
  const hasMatchingImage = avatarImagePath
    ? imageStatus.path === avatarImagePath
      ? imageStatus.available
      : null
    : false

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  useEffect(() => {
    if (!avatarImagePath) return undefined

    let active = true
    const image = new window.Image()
    image.onload = () => {
      if (active) setImageStatus({ path: avatarImagePath, available: true })
    }
    image.onerror = () => {
      if (active) setImageStatus({ path: avatarImagePath, available: false })
    }
    image.src = avatarImagePath

    return () => {
      active = false
      image.onload = null
      image.onerror = null
    }
  }, [avatarImagePath])

  const themes = Object.entries(avatarThemes)
  const randomize = () => {
    const otherThemes = themes.filter(([key]) => key !== selectedTheme)
    const [key] = otherThemes[Math.floor(Math.random() * otherThemes.length)]
    onSelect(key)
  }

  return (
    <div
      className="avatar-workshop-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="avatar-workshop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-workshop-title"
      >
        <header className="avatar-workshop-header">
          <div>
            <span className="section-kicker">YOUR LOOK · YOUR RULES</span>
            <h2 id="avatar-workshop-title">Avatar workshop</h2>
            <p>Pick a look that feels like you. Your profile stays yours.</p>
          </div>
          <button
            className="avatar-workshop-close"
            type="button"
            aria-label="Close avatar workshop"
            autoFocus
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="avatar-workshop-content">
          <div className="avatar-workshop-preview">
            <div className="portrait">
              <AnimeAvatar mbti={profile.mbti} themeKey={selectedTheme} />
            </div>
            <strong>{profile.name}</strong>
            <span>
              {hasMatchingImage
                ? `${profile.mbti} avatar`
                : avatarThemes[selectedTheme].title}
            </span>
          </div>
          <div className="avatar-theme-picker">
            {hasMatchingImage ? (
              <>
                <span className="section-kicker">MATCHED TO YOUR TYPE</span>
                <p className="avatar-workshop-note">
                  Your {profile.mbti} avatar is selected automatically from
                  your profile. This image is cosmetic and does not affect
                  your profile data.
                </p>
              </>
            ) : hasMatchingImage === null ? (
              <p className="avatar-workshop-note" role="status">
                Checking for your {profile.mbti} avatar…
              </p>
            ) : (
              <>
                <span className="section-kicker">CHOOSE YOUR COLOR STORY</span>
                <div className="avatar-theme-options">
                  {themes.map(([key, theme], index) => (
                    <button
                      key={key}
                      className={`avatar-theme-option ${selectedTheme === key ? 'selected' : ''}`}
                      type="button"
                      aria-pressed={selectedTheme === key}
                      onClick={() => onSelect(key)}
                    >
                      <span className="avatar-theme-swatch">
                        {theme.hair.map((color) => (
                          <i key={color} style={{ backgroundColor: color }} />
                        ))}
                      </span>
                      <span>
                        <strong>{theme.title}</strong>
                        <small>Style {String(index + 1).padStart(2, '0')}</small>
                      </span>
                      <b aria-hidden="true">{selectedTheme === key ? '✓' : '＋'}</b>
                    </button>
                  ))}
                </div>
                <p className="avatar-workshop-note">
                  Avatar colors are cosmetic only. They don’t describe your
                  personality or affect your profile.
                </p>
              </>
            )}
            <div className="avatar-workshop-actions">
              {!hasMatchingImage && hasMatchingImage !== null && (
                <button
                  className="avatar-randomize-button"
                  type="button"
                  onClick={randomize}
                >
                  ↻ Surprise me
                </button>
              )}
              <button
                className="primary-button"
                type="button"
                onClick={onClose}
              >
                Looking good
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
