type NamedUser = {
  name?: string | null
  surname?: string | null
  userName?: string | null
}

/** Two letters for an avatar: first name and surname, or the start of the username. */
export const initialsOf = (user: NamedUser): string => {
  const fromName = `${user.name?.trim()?.[0] ?? ''}${user.surname?.trim()?.[0] ?? ''}`
  if (fromName) return fromName.toUpperCase()
  return (user.userName ?? '?').slice(0, 2).toUpperCase()
}

/** The person's full name, or their username when they have none. */
export const displayNameOf = (user: NamedUser): string =>
  [user.name, user.surname].filter(Boolean).join(' ') || user.userName || 'Unnamed user'
