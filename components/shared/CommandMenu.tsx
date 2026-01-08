'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { FileText, FolderOpen, Plus, Search, Upload } from 'lucide-react'

interface CommandMenuProps {
  cases?: Array<{ id: string; title: string }>
  onNewCase?: () => void
  onUpload?: () => void
}

export function CommandMenu({ cases = [], onNewCase, onUpload }: CommandMenuProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search cases, documents, or actions..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Quick Actions">
          {onNewCase && (
            <CommandItem
              onSelect={() => {
                onNewCase()
                setOpen(false)
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              <span>New Case</span>
            </CommandItem>
          )}
          {onUpload && (
            <CommandItem
              onSelect={() => {
                onUpload()
                setOpen(false)
              }}
            >
              <Upload className="mr-2 h-4 w-4" />
              <span>Upload Document</span>
            </CommandItem>
          )}
          <CommandItem
            onSelect={() => {
              router.push('/')
              setOpen(false)
            }}
          >
            <FolderOpen className="mr-2 h-4 w-4" />
            <span>View All Cases</span>
          </CommandItem>
        </CommandGroup>

        {cases.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Cases">
              {cases.map((caseItem) => (
                <CommandItem
                  key={caseItem.id}
                  onSelect={() => {
                    router.push(`/cases/${caseItem.id}`)
                    setOpen(false)
                  }}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  <span>{caseItem.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  )
}
