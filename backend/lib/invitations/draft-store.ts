import {
  DraftStorageError,
  parseDraftRecord,
  type DraftRecord,
  type DraftRepository,
} from './drafts.ts'

const INDEX_KEY = 'nimantra:drafts:index'
const DRAFT_KEY_PREFIX = 'nimantra:draft:'
const STORAGE_PROBE_KEY = 'nimantra:drafts:probe'
const EMPTY_DRAFT_LIST: DraftRecord[] = []

/** Minimal storage surface — satisfied by window.localStorage and test fakes. */
export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

function draftKey(id: string): string {
  return `${DRAFT_KEY_PREFIX}${id}`
}

function isStorageAvailable(storage: KeyValueStorage): boolean {
  try {
    storage.setItem(STORAGE_PROBE_KEY, '1')
    storage.removeItem(STORAGE_PROBE_KEY)
    return true
  } catch {
    return false
  }
}

function defaultBrowserStorage(): KeyValueStorage | undefined {
  if (typeof window === 'undefined') return undefined
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

/**
 * localStorage-backed draft repository. Prototype-only persistence: records
 * live in this browser profile and are lost with site data. Reads validate
 * every record with the draft schema; corrupt or incompatible entries are
 * skipped rather than thrown.
 */
export class LocalStorageDraftRepository implements DraftRepository {
  private readonly storage: KeyValueStorage | undefined
  private readonly available: boolean
  private listCache: DraftRecord[] | undefined
  private readonly recordCache = new Map<string, { raw: string; record: DraftRecord | undefined }>()

  constructor(storage: KeyValueStorage | undefined = defaultBrowserStorage()) {
    this.storage = storage
    this.available = storage !== undefined && isStorageAvailable(storage)
  }

  get isAvailable(): boolean {
    return this.available
  }

  private requireStorage(): KeyValueStorage {
    if (!this.storage || !this.available) {
      throw new DraftStorageError('unavailable', 'Browser storage is not available in this context.')
    }
    return this.storage
  }

  private readIndex(storage: KeyValueStorage): string[] {
    try {
      const raw = storage.getItem(INDEX_KEY)
      if (!raw) return []
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
    } catch {
      return []
    }
  }

  private writeIndex(storage: KeyValueStorage, ids: string[]): void {
    try {
      storage.setItem(INDEX_KEY, JSON.stringify(ids))
    } catch (error) {
      throw this.asStorageError(error)
    }
  }

  private asStorageError(error: unknown): DraftStorageError {
    const name = error instanceof DOMException || error instanceof Error ? error.name : ''
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED') {
      return new DraftStorageError('quota', 'Browser storage is full. Delete old drafts or export your work.')
    }
    return new DraftStorageError('unavailable', 'Browser storage rejected the write.')
  }

  list(): DraftRecord[] {
    if (!this.available || !this.storage) return EMPTY_DRAFT_LIST
    if (this.listCache) return this.listCache
    const records: DraftRecord[] = []
    for (const id of this.readIndex(this.storage)) {
      const record = this.readRecord(this.storage, id)
      if (record) records.push(record)
    }
    this.listCache = records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return this.listCache
  }

  get(id: string): DraftRecord | undefined {
    if (!this.available || !this.storage) return undefined
    return this.readRecord(this.storage, id)
  }

  private readRecord(storage: KeyValueStorage, id: string): DraftRecord | undefined {
    let raw: string | null
    try {
      raw = storage.getItem(draftKey(id))
    } catch {
      return undefined
    }
    if (raw === null) {
      this.recordCache.delete(id)
      return undefined
    }
    const cached = this.recordCache.get(id)
    if (cached && cached.raw === raw) return cached.record
    let record: DraftRecord | undefined
    try {
      record = parseDraftRecord(JSON.parse(raw))
    } catch {
      record = undefined
    }
    this.recordCache.set(id, { raw, record })
    return record
  }

  put(record: DraftRecord): void {
    const parsed = parseDraftRecord(record)
    if (!parsed) {
      throw new DraftStorageError('invalid-record', 'Draft record failed schema validation before saving.')
    }
    const storage = this.requireStorage()
    const raw = JSON.stringify(parsed)
    try {
      storage.setItem(draftKey(parsed.id), raw)
    } catch (error) {
      throw this.asStorageError(error)
    }
    this.recordCache.set(parsed.id, { raw, record: parsed })
    this.listCache = undefined
    const ids = this.readIndex(storage)
    if (!ids.includes(parsed.id)) {
      this.writeIndex(storage, [...ids, parsed.id])
    }
  }

  remove(id: string): void {
    if (!this.available || !this.storage) return
    this.storage.removeItem(draftKey(id))
    this.recordCache.delete(id)
    this.listCache = undefined
    const ids = this.readIndex(this.storage).filter((existing) => existing !== id)
    this.writeIndex(this.storage, ids)
  }
}

let sharedRepository: LocalStorageDraftRepository | undefined

/** Lazily-created browser repository. Never call during server rendering. */
export function getDraftRepository(): DraftRepository {
  if (!sharedRepository) {
    sharedRepository = new LocalStorageDraftRepository()
  }
  return sharedRepository
}
