import { useState } from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/constants/routes';
import { dailyChecklist, findHelpJob } from '@/content/help';
import { helpStorage } from '@/services/storage/helpStorage';
import styles from '@/styles/help.module.css';
import type { HelpLanguage } from '@/types/help.types';

export function HelpDailyChecklist({ language }: { language: HelpLanguage }) {
  const [ticks, setTicks] = useState(helpStorage.getTicks);

  const toggle = (slug: string) => {
    const next = ticks.includes(slug) ? ticks.filter((tick) => tick !== slug) : [...ticks, slug];
    helpStorage.setTicks(next);
    setTicks(next);
  };

  return (
    <ul className={styles.checklist}>
      {dailyChecklist.map((slug) => {
        const job = findHelpJob(slug);
        if (!job) return null;
        const { title } = job[language];
        const isDone = ticks.includes(slug);
        return (
          <li key={slug}>
            <input
              type="checkbox"
              aria-label={title}
              checked={isDone}
              onChange={() => toggle(slug)}
            />
            <span className={isDone ? styles.done : undefined}>
              <Link to={`${ROUTES.help}/${slug}`}>{title}</Link>
              <small>{job.menuPath}</small>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
