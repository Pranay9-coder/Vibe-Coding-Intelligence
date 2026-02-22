import { CompanyNote, SavedList, SavedSearch, Thesis } from '@/types';
import { generateId } from './utils';

const STORAGE_KEYS = {
  NOTES: 'vc_notes',
  LISTS: 'vc_lists',
  SAVED_SEARCHES: 'vc_saved_searches',
  THESIS: 'vc_thesis'
};

// Notes
export function getNotes(): CompanyNote[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEYS.NOTES);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveNote(companyId: string, content: string): CompanyNote {
  const notes = getNotes();
  const note: CompanyNote = {
    id: generateId(),
    companyId,
    content,
    createdAt: new Date().toISOString()
  };
  notes.push(note);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
  }
  return note;
}

export function deleteNote(noteId: string): void {
  const notes = getNotes().filter(n => n.id !== noteId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
  }
}

export function getCompanyNotes(companyId: string): CompanyNote[] {
  return getNotes().filter(n => n.companyId === companyId);
}

// Lists
export function getLists(): SavedList[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEYS.LISTS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function createList(name: string, description?: string): SavedList {
  const lists = getLists();
  const list: SavedList = {
    id: generateId(),
    name,
    description,
    companyIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  lists.push(list);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.LISTS, JSON.stringify(lists));
  }
  return list;
}

export function updateList(id: string, updates: Partial<SavedList>): SavedList | null {
  const lists = getLists();
  const index = lists.findIndex(l => l.id === id);
  if (index === -1) return null;

  lists[index] = {
    ...lists[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.LISTS, JSON.stringify(lists));
  }
  return lists[index];
}

export function deleteList(id: string): void {
  const lists = getLists().filter(l => l.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.LISTS, JSON.stringify(lists));
  }
}

export function addCompanyToList(listId: string, companyId: string): void {
  const lists = getLists();
  const list = lists.find(l => l.id === listId);
  if (list && !list.companyIds.includes(companyId)) {
    list.companyIds.push(companyId);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.LISTS, JSON.stringify(lists));
    }
  }
}

export function removeCompanyFromList(listId: string, companyId: string): void {
  const lists = getLists();
  const list = lists.find(l => l.id === listId);
  if (list) {
    list.companyIds = list.companyIds.filter(id => id !== companyId);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.LISTS, JSON.stringify(lists));
    }
  }
}

// Saved Searches
export function getSavedSearches(): SavedSearch[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SAVED_SEARCHES);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveSearch(
  name: string,
  query: string,
  filters: { sector?: string; stage?: string; location?: string }
): SavedSearch {
  const searches = getSavedSearches();
  const search: SavedSearch = {
    id: generateId(),
    name,
    query,
    filters,
    createdAt: new Date().toISOString()
  };
  searches.push(search);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.SAVED_SEARCHES, JSON.stringify(searches));
  }
  return search;
}

export function deleteSavedSearch(id: string): void {
  const searches = getSavedSearches().filter(s => s.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.SAVED_SEARCHES, JSON.stringify(searches));
  }
}

// Thesis
export function getThesis(): Thesis | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(STORAGE_KEYS.THESIS);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveThesis(thesis: Thesis): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.THESIS, JSON.stringify(thesis));
  }
}

export function clearThesis(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEYS.THESIS);
  }
}
