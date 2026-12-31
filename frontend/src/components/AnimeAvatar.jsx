import { useId, useState } from 'react'
import { avatarThemes } from '../data/avatarThemes.js'
import { getAvatarImagePath, getAvatarThemeKey } from '../utils/avatar.js'

export default function AnimeAvatar({ mbti, themeKey }) {
  const gradientId = useId().replace(/:/g, '')
  const theme = avatarThemes[themeKey || getAvatarThemeKey(mbti)]
  const avatarImagePath = getAvatarImagePath(mbti)
  const [failedImagePath, setFailedImagePath] = useState('')

  if (avatarImagePath && failedImagePath !== avatarImagePath) {
    return (
      <img
        className="anime-avatar"
        src={avatarImagePath}
        alt={`${mbti} employee avatar`}
        onError={() => setFailedImagePath(avatarImagePath)}
      />
    )
  }

  return (
    <svg
      className="anime-avatar"
      viewBox="0 0 220 280"
      role="img"
      aria-label={`${mbti} chibi anime adventurer with a puppy companion, ${theme.title} style`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${gradientId}-hair`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={theme.hair[0]} />
          <stop offset=".48" stopColor={theme.hair[1]} />
          <stop offset="1" stopColor={theme.hair[2]} />
        </linearGradient>
        <linearGradient id={`${gradientId}-coat`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={theme.coat[0]} />
          <stop offset="1" stopColor={theme.coat[1]} />
        </linearGradient>
        <radialGradient id={`${gradientId}-cheek`}>
          <stop stopColor="#f08eae" stopOpacity=".62" />
          <stop offset="1" stopColor="#f08eae" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${gradientId}-puppy`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffef5" />
          <stop offset="1" stopColor="#d9d8e0" />
        </linearGradient>
        <radialGradient id={`${gradientId}-iris`} cx=".35" cy=".2" r=".9">
          <stop offset="0" stopColor="#fff7ff" />
          <stop offset=".24" stopColor={theme.accent} />
          <stop offset=".67" stopColor={theme.eyes} />
          <stop offset="1" stopColor={theme.coat[1]} />
        </radialGradient>
      </defs>

      <circle cx="110" cy="137" r="111" fill={theme.eyes} opacity=".1" />
      <path d="m45 280 2-45c2-29 23-48 54-53h18c31 5 52 24 54 53l2 45H45Z" fill={`url(#${gradientId}-coat)`} />
      <path d="M58 231c-9-17-23-20-37-8 4 18 17 28 34 27m109-19c9-17 23-20 37-8-4 18-17 28-34 27" fill="none" stroke={`url(#${gradientId}-coat)`} strokeWidth="13" strokeLinecap="round" />
      <path d="M50 232c-22-15-30-42-20-69 7-20-1-35-15-47 2-12 10-20 22-22-8-30 2-54 25-68 12-28 37-38 64-29 28-12 55-1 68 23 24 14 33 41 22 68 14 7 20 20 15 35-12 15-13 31-6 50 10 27 1 51-18 65l-13-37-128-1-16 32Z" fill={`url(#${gradientId}-hair)`} />
      <path d="M47 98c-13-7-23 2-20 17 2 11 10 18 23 17m123-34c13-7 23 2 20 17-2 11-10 18-23 17" fill="#f4c6ad" />
      <path d="M51 101c0-39 24-63 59-63s59 24 59 63l-5 54c-3 38-23 61-54 61s-51-23-54-61l-5-54Z" fill="#ffdbc2" />
      <path d="M40 104c-5-43 16-80 54-90 36-10 73 8 85 43 7 20 4 39-2 56-10-8-18-22-22-40-18 20-47 31-91 35-8 18-15 28-24 33l-8-37Z" fill={`url(#${gradientId}-hair)`} />
      <path d="M48 111c-2-31 13-59 42-74-11 20-7 39 8 53-13 13-28 23-45 31l-5-10Zm43-18c-2-25 14-48 38-59-13 19-12 37 2 51-9 13-23 24-39 32 5-9 4-17-1-24Zm33-4c8-20 22-29 40-28-12 12-15 25-7 40-13 3-25-1-33-12Z" fill={`url(#${gradientId}-hair)`} />
      <path d="M55 103c5-22 17-39 34-51m12 35c3-18 12-32 25-43m7 39c7-10 15-16 25-19" fill="none" stroke="#fff9ff" strokeOpacity=".62" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M51 112c-8 32-5 64 6 91-20-12-29-33-25-55l7-29 12-7Zm118-1c9 33 6 66-6 94 21-13 30-34 26-56l-8-30-12-8Z" fill={`url(#${gradientId}-hair)`} />
      <path d="M57 67c12-20 29-34 48-40M82 61c12-16 27-27 43-34m4 31c11-12 23-19 36-21M46 162c-2 15 0 28 5 40m123-42c2 16 0 30-5 43" fill="none" stroke="#fff6ff" strokeOpacity=".58" strokeWidth="4" strokeLinecap="round" />
      <path d="M51 98c5-23 20-46 40-57m-25 61c10-20 25-35 42-45m43 50c-6-14-14-26-26-35m47 86c4 13 3 26-1 37m-130-37c-4 13-3 26 1 37" fill="none" stroke={theme.hair[2]} strokeOpacity=".32" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M49 159c-13 5-18 17-12 28 4 7 10 10 18 10-11 7-13 18-6 26 6 7 16 7 23 1-4 12 1 22 11 24 7 1 13-2 17-9-14-7-21-19-21-39l-15-37-15-4Zm122 0c13 5 18 17 12 28-4 7-10 10-18 10 11 7 13 18 6 26-6 7-16 7-23 1 4 12-1 22-11 24-7 1-13-2-17-9 14-7 21-19 21-39l15-37 15-4Z" fill={`url(#${gradientId}-hair)`} />
      <path d="M44 218c-10 5-12 15-6 22 5 7 15 8 23 3 3 9 12 13 20 8 5-3 7-10 4-16-10 4-20-1-24-9-4-7-10-10-17-8Zm132 0c10 5 12 15 6 22-5 7-15 8-23 3-3 9-12 13-20 8-5-3-7-10-4-16 10 4 20-1 24-9 4-7 10-10 17-8Z" fill={`url(#${gradientId}-hair)`} />
      <path d="M44 193c7 5 12 5 18 2m-10 23c7 4 13 3 18-2m106-23c-7 5-12 5-18 2m10 23c-7 4-13 3-18-2" fill="none" stroke="#fff6ff" strokeOpacity=".48" strokeWidth="3" strokeLinecap="round" />
      <path d="M66 122c10-12 25-13 36-4m16-2c11-9 26-8 36 4" fill="none" stroke="#674d67" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="88" cy="145" rx="18" ry="25" fill="#fffdf7" stroke="#866c88" strokeWidth="1.5" />
      <ellipse cx="132" cy="145" rx="18" ry="25" fill="#fffdf7" stroke="#866c88" strokeWidth="1.5" />
      <ellipse cx="90" cy="150" rx="12" ry="20" fill={`url(#${gradientId}-iris)`} />
      <ellipse cx="130" cy="150" rx="12" ry="20" fill={`url(#${gradientId}-iris)`} />
      <ellipse cx="91" cy="155" rx="6" ry="13" fill="#29304e" />
      <ellipse cx="129" cy="155" rx="6" ry="13" fill="#29304e" />
      <path d="M70 139c3-12 12-19 20-19 9 0 16 7 18 17m14 0c2-10 9-17 18-17 8 0 17 7 20 19" fill="none" stroke="#5b486d" strokeWidth="3" strokeLinecap="round" />
      <circle cx="96" cy="139" r="5.5" fill="#fff" />
      <circle cx="135" cy="139" r="5.5" fill="#fff" />
      <circle cx="84" cy="158" r="3.5" fill="#fff" opacity=".95" />
      <circle cx="123" cy="158" r="3.5" fill="#fff" opacity=".95" />
      <path d="m101 145 3-4m12 4-3-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".8" />
      <ellipse cx="65" cy="170" rx="19" ry="10" fill={`url(#${gradientId}-cheek)`} />
      <ellipse cx="155" cy="170" rx="19" ry="10" fill={`url(#${gradientId}-cheek)`} />
      <path d="M107 171c2 2 4 2 6 0" fill="none" stroke="#bd7180" strokeWidth="2" strokeLinecap="round" />
      <path d="M101 182c6-4 12-4 18 0-1 8-4 12-9 12s-8-4-9-12Z" fill="#9d526b" />
      <path d="M106 189c3-2 6-2 8 0-1 4-2 6-4 6s-3-2-4-6Z" fill="#f49bae" />
      <path d="m70 232 40 27 40-27-13-20H83l-13 20Z" fill="#fffdf6" />
      <path d="m75 227 35 25 35-25-8-14H83l-8 14Z" fill="#dbe8f5" />
      <path d="m83 217 27 25 27-25-8-10H91l-8 10Z" fill="#fffdf6" />
      <path d="m104 223 6 9 6-9-6-8-6 8Z" fill={theme.accent} />
      <path d="M53 74c-9-6-16 0-13 9 2 6 7 10 14 9m109 29c9-10 20-9 24 1 2 7-1 13-8 18" fill="none" stroke="#f3c49e" strokeWidth="3" strokeLinecap="round" />
      <path d="m42 78 5 10 11 1-8 7 2 11-10-6-10 6 2-11-8-7 11-1 5-10Z" fill="#f6ca74" stroke="#fff1d2" strokeWidth="2" />
      <path d="m174 107 4 7 8 1-6 5 1 8-7-4-7 4 1-8-6-5 8-1 4-7Z" fill={theme.accent} stroke="#fff1d2" strokeWidth="1.5" />
      <path d={theme.emblem} fill={theme.accent} stroke="#fff5d5" strokeWidth="2" strokeLinejoin="round" />
      <path d="m178 171 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z" fill="#f6ca74" />
      <path d="M76 250c-6-10-13-11-19-4-4 5-2 12 5 15 6 2 11-2 14-8m68-3c6-10 13-11 19-4 4 5 2 12-5 15-6 2-11-2-14-8" fill="#ffdbc2" stroke="#d7a995" strokeWidth="2" />
      <path d="M78 264c0-21 13-36 32-36s32 15 32 36v16H78v-16Z" fill={`url(#${gradientId}-puppy)`} />
      <path d="M87 244c-13-19-27-17-28-3-1 12 5 22 19 25m45-22c13-19 27-17 28-3 1 12-5 22-19 25" fill="#f5f2f3" stroke="#d6d3dd" strokeWidth="2.5" />
      <path d="M77 253c0-17 14-29 33-29s33 12 33 29-13 27-33 27-33-10-33-27Z" fill={`url(#${gradientId}-puppy)`} stroke="#dedbe3" strokeWidth="1.5" />
      <ellipse cx="88" cy="263" rx="6" ry="3" fill="#f3b6c1" opacity=".45" />
      <ellipse cx="132" cy="263" rx="6" ry="3" fill="#f3b6c1" opacity=".45" />
      <ellipse cx="98" cy="253" rx="3" ry="4" fill="#393541" />
      <ellipse cx="122" cy="253" rx="3" ry="4" fill="#393541" />
      <path d="m106 260 4-3 4 3-4 4-4-4Z" fill="#8e6471" />
      <path d="M110 264v3m0 0c-3 4-7 4-9 1m9-1c3 4 7 4 9 1" fill="none" stroke="#8e6471" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M108 268c-1 4 0 6 2 6s3-2 2-6" fill="#ec91a4" />
      <path d="M86 236c4-5 8-7 12-7m24 7c-4-5-8-7-12-7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="91" cy="265" r="2" fill="#f1b3c2" opacity=".7" />
      <circle cx="129" cy="265" r="2" fill="#f1b3c2" opacity=".7" />
    </svg>
  )
}
