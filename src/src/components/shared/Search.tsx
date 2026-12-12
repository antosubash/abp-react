'use client'

import { useDebounce } from '@/lib/hooks/useDebounce'
import { Input, InputGroup, InputGroupAddon, InputGroupButton } from '@nuvui/react'
import { Search as SearchIcon, X } from 'lucide-react'
import { memo, useEffect, useRef, useState } from 'react'

type SearchProps = {
  onUpdate: (searchStr: string) => void
  value: string
  placeholder?: string
  /** The field's name for screen readers. */
  label?: string
  className?: string
}

/** A search field that reports what's typed once typing pauses. */
function SearchInput({
  onUpdate,
  value,
  placeholder = 'Search…',
  label = 'Search',
  className,
}: SearchProps) {
  const [term, setTerm] = useState(value)
  const debounced = useDebounce(term)
  const onUpdateRef = useRef(onUpdate)
  onUpdateRef.current = onUpdate

  useEffect(() => {
    onUpdateRef.current(debounced.trim())
  }, [debounced])

  return (
    <InputGroup className={className} role="search">
      <InputGroupAddon>
        <SearchIcon size={16} aria-hidden />
      </InputGroupAddon>
      <Input
        type="search"
        aria-label={label}
        value={term}
        placeholder={placeholder}
        onChange={(e) => setTerm(e.target.value)}
      />
      {term && (
        <InputGroupButton aria-label="Clear search" onClick={() => setTerm('')}>
          <X size={14} aria-hidden />
        </InputGroupButton>
      )}
    </InputGroup>
  )
}

export const Search = memo(SearchInput)
