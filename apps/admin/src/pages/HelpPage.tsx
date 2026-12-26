import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { HelpDailyChecklist } from '@/components/help/HelpDailyChecklist';
import { HelpLanguageSwitch, useHelpLanguage } from '@/components/help/HelpLanguageSwitch';
import { HelpText } from '@/components/help/HelpText';
import { ROUTES } from '@/constants/routes';
import { helpJobs, helpSections, helpTables, helpUi, orderFlow } from '@/content/help';
import styles from '@/styles/help.module.css';
import sharedStyles from '@/styles/shared.module.css';
import type { HelpJob, HelpLanguage, HelpTable } from '@/types/help.types';
import { searchHelpJobs, searchHelpTables } from '@/utils/helpSearch';

export function HelpPage() {
  const [language, setLanguage] = useHelpLanguage();
  const [query, setQuery] = useState('');
  const { hash } = useLocation();
  const ui = helpUi[language];
  const isSearching = query.trim() !== '';

  // "Help with this page" links to a section, e.g. /help#orders.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const foundJobs = isSearching ? searchHelpJobs(helpJobs, query) : [];
  const foundTables = isSearching ? searchHelpTables(helpTables, query) : helpTables;

  return (
    <section>
      <HelpLanguageSwitch language={language} onChange={setLanguage} />
      <h2 className={sharedStyles.pageTitle}>{ui.title}</h2>
      <p className={sharedStyles.pageSubtitle}>{ui.intro}</p>
      <input
        type="search"
        className={`${sharedStyles.input} ${styles.search}`}
        aria-label={ui.search}
        placeholder={ui.search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      {isSearching ? (
        <>
          <JobLinks jobs={foundJobs} language={language} />
          {foundJobs.length === 0 && foundTables.length === 0 ? (
            <div className={sharedStyles.empty}>
              <strong>{ui.noneTitle}</strong>
              <p>{ui.noneText}</p>
            </div>
          ) : null}
        </>
      ) : (
        <>
          <div className={styles.block} id="start">
            <h3 className={styles.heading}>{ui.start}</h3>
            <p className={sharedStyles.pageSubtitle}>{ui.startLead}</p>
            <h4 className={styles.subheading}>{ui.dayTitle}</h4>
            <p className={sharedStyles.pageSubtitle}>{ui.dayWhy}</p>
            <HelpDailyChecklist language={language} />
            <h4 className={styles.subheading}>{ui.flowTitle}</h4>
            <p className={sharedStyles.pageSubtitle}>{ui.flowWhy}</p>
            <ol className={styles.flow}>
              {orderFlow.map((step) => (
                <li key={step.en.title} className={step.isAdminStep ? styles.adminStep : undefined}>
                  <strong>{step[language].title}</strong>
                  {step[language].text}
                </li>
              ))}
            </ol>
          </div>
          {helpSections.map((section) => (
            <div key={section.id} className={styles.block} id={section.id}>
              <h3 className={styles.heading}>{section.title}</h3>
              <p className={sharedStyles.pageSubtitle}>{section.lead[language]}</p>
              <JobLinks jobs={section.jobs} language={language} />
            </div>
          ))}
        </>
      )}

      {foundTables.length > 0 ? (
        <div className={styles.block} id="look-up">
          <h3 className={styles.heading}>{ui.lookup}</h3>
          {foundTables.map((table) => (
            <LookupTable key={table.title.en} table={table} language={language} />
          ))}
        </div>
      ) : null}
    </section>
  );
}

function JobLinks({ jobs, language }: { jobs: HelpJob[]; language: HelpLanguage }) {
  return (
    <div className={styles.jobGrid}>
      {jobs.map((job) => (
        <Link key={job.slug} className={styles.jobLink} to={`${ROUTES.help}/${job.slug}`}>
          <strong>{job[language].title}</strong>
          <span>{job[language].why}</span>
        </Link>
      ))}
    </div>
  );
}

function LookupTable({ table, language }: { table: HelpTable; language: HelpLanguage }) {
  return (
    <>
      <h4 className={styles.subheading}>{table.title[language]}</h4>
      <div className={sharedStyles.tableWrap}>
        <table className={`${sharedStyles.table} ${styles.lookup}`}>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.term}>
                <th scope="row">{row.term}</th>
                <td>
                  <HelpText text={row[language]} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
