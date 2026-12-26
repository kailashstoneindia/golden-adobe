import { useState } from 'react';

import { helpStorage } from '@/services/storage/helpStorage';
import styles from '@/styles/shared.module.css';
import type { HelpLanguage } from '@/types/help.types';

const LANGUAGES: { value: HelpLanguage; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hinglish' },
];

export function useHelpLanguage() {
  const [language, setLanguage] = useState<HelpLanguage>(helpStorage.getLanguage);
  const choose = (next: HelpLanguage) => {
    helpStorage.setLanguage(next);
    setLanguage(next);
  };
  return [language, choose] as const;
}

type HelpLanguageSwitchProps = {
  language: HelpLanguage;
  onChange: (language: HelpLanguage) => void;
};

export function HelpLanguageSwitch({ language, onChange }: HelpLanguageSwitchProps) {
  return (
    <div className={styles.tabs} role="group" aria-label="Language">
      {LANGUAGES.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={language === value}
          className={`${styles.tab} ${language === value ? styles.tabActive : ''}`}
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
