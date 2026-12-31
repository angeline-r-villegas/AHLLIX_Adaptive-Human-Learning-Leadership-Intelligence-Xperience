import CharacterSheet from './CharacterSheet.jsx'

export default function EmployeeCharacterSheet({
  profile,
  avatarThemeKey,
  onCustomize,
}) {
  return (
    <CharacterSheet
      profile={profile}
      employeeView
      avatarThemeKey={avatarThemeKey}
      onCustomize={onCustomize}
    />
  )
}
