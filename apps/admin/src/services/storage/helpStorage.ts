import { STORAGE_KEYS } from '@/constants/storageKeys';
import type { HelpLanguage } from '@/types/help.types';

// Conveniences only: the Help page works the same when storage is blocked.
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Nothing is lost beyond remembering it next time.
  }
}

// The local date, so the checklist clears at the admin's midnight.
function today(): string {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

export const helpStorage = {
  getLanguage(): HelpLanguage {
    return read(STORAGE_KEYS.helpLanguage) === 'hi' ? 'hi' : 'en';
  },

  setLanguage(language: HelpLanguage): void {
    write(STORAGE_KEYS.helpLanguage, language);
  },

  getTicks(): string[] {
    const [day, slugs] = (read(STORAGE_KEYS.helpChecklist) ?? '').split('|');
    return day === today() && slugs ? slugs.split(',') : [];
  },

  setTicks(slugs: string[]): void {
    write(STORAGE_KEYS.helpChecklist, `${today()}|${slugs.join(',')}`);
  },
};
