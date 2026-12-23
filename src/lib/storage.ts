import { FeedbackEntry } from '../types/sies';

const STORAGE_KEY = 'sies_anonymous_feedback_v1';

export function loadUserFeedback(): FeedbackEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FeedbackEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as FeedbackEntry).id === 'string' &&
        typeof (item as FeedbackEntry).category === 'string' &&
        typeof (item as FeedbackEntry).monthIndex === 'number'
    );
  } catch {
    return [];
  }
}

export function saveUserFeedback(entries: FeedbackEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore quota/storage restrictions in private browsing modes
  }
}

export function clearUserFeedback(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}
