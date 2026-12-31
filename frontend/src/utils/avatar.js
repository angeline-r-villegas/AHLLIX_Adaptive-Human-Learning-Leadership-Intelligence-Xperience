import { avatarImageExtensions } from '../data/avatarThemes.js'

export function getAvatarThemeKey(mbti) {
  const type = (mbti || '').toUpperCase()
  if (type.includes('NT')) return 'NT'
  if (type.includes('NF')) return 'NF'
  if (type[1] === 'S' && type[3] === 'J') return 'SJ'
  if (type[1] === 'S' && type[3] === 'P') return 'SP'
  return 'NT'
}

export function getAvatarImagePath(mbti) {
  const type = (mbti || '').trim().toUpperCase()
  const extension = avatarImageExtensions[type]
  return extension ? `/avatars/${type}.${extension}` : null
}
