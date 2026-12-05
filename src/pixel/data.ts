import catalogData from './vendor/catalog.json'
import { CORE, type CoreEntry } from './core'

export interface CatalogExample {
  title: string
  note?: string
  html: string
}

/** A pixel component that ships as a stylesheet plus markup to copy. */
export interface CatalogEntry {
  name: string
  title: string
  group: string
  summary: string
  dependsOn: string[]
  examples: CatalogExample[]
  classes: Array<{ name: string; description: string }>
}

const catalog = catalogData as {
  groups: Array<{ id: string; title: string }>
  items: CatalogEntry[]
}

export const GROUPS = catalog.groups

export type Entry = { kind: 'core'; entry: CoreEntry } | { kind: 'catalog'; entry: CatalogEntry }

/** Every pixel component, with the Benos components first within each group. */
export const ENTRIES: Entry[] = GROUPS.flatMap((group) => [
  ...CORE.filter((entry) => entry.group === group.id).map((entry): Entry => ({ kind: 'core', entry })),
  ...catalog.items.filter((entry) => entry.group === group.id).map((entry): Entry => ({ kind: 'catalog', entry })),
])

export function findEntry(name: string): Entry | undefined {
  return ENTRIES.find((item) => item.entry.name === name)
}

export const groupTitle = (id: string) => GROUPS.find((group) => group.id === id)?.title ?? id

/** True when an entry is in the chosen group (or no group is chosen) and matches every word typed. */
export function matches(item: Entry, query: string, group: string | null): boolean {
  if (group && item.entry.group !== group) return false
  const haystack = `${item.entry.title} ${item.entry.name} ${item.entry.summary} ${groupTitle(item.entry.group)}`.toLowerCase()
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word))
}
