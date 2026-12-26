import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';

import { HelpLanguageSwitch, useHelpLanguage } from '@/components/help/HelpLanguageSwitch';
import { HelpScreenshot } from '@/components/help/HelpScreenshot';
import { HelpText } from '@/components/help/HelpText';
import { ROUTES } from '@/constants/routes';
import { findHelpJob, helpSections, helpUi } from '@/content/help';
import styles from '@/styles/help.module.css';
import sharedStyles from '@/styles/shared.module.css';

// One job: its steps beside a screenshot whose blue numbers match them.
export function HelpTopicPage() {
  const { slug } = useParams();
  const [language, setLanguage] = useHelpLanguage();
  const ui = helpUi[language];
  const job = findHelpJob(slug);

  // Following a link at the foot of one job must open the next at its top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!job) {
    return (
      <section>
        <p className={sharedStyles.pageSubtitle}>{ui.missing}</p>
        <Link className={styles.back} to={ROUTES.help}>
          ← {ui.back}
        </Link>
      </section>
    );
  }

  const text = job[language];
  const section = helpSections.find(({ jobs }) => jobs.includes(job));
  const others = section?.jobs.filter((other) => other !== job) ?? [];

  return (
    <section>
      <Link className={styles.back} to={ROUTES.help}>
        ← {ui.back}
      </Link>
      <HelpLanguageSwitch language={language} onChange={setLanguage} />
      <div className={styles.topic}>
        <div>
          <h2 className={sharedStyles.pageTitle}>{text.title}</h2>
          <p className={sharedStyles.pageSubtitle}>{text.why}</p>
          <p className={styles.where}>
            {ui.menu}: {job.menuPath}
          </p>
          <Link
            className={`${sharedStyles.button} ${sharedStyles.buttonPrimary} ${styles.open}`}
            to={job.route}
          >
            {ui.open}
          </Link>
          <ol className={styles.steps}>
            {text.steps.map((step) => (
              <li key={step}>
                <HelpText text={step} />
              </li>
            ))}
          </ol>
          {text.care ? (
            <p className={styles.care}>
              <strong>{ui.care}</strong> <HelpText text={text.care} />
            </p>
          ) : null}
          {text.next ? (
            <p className={styles.next}>
              <HelpText text={text.next} />
            </p>
          ) : null}
          {job.problems ? (
            <dl className={styles.problems}>
              {job.problems.map((problem) => (
                <div key={problem.message}>
                  <dt>“{problem.message}”</dt>
                  <dd>
                    <HelpText text={problem[language]} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        {job.image ? (
          <HelpScreenshot
            key={job.slug}
            name={job.image}
            alt={job.imageAlt ?? text.title}
            enlargeLabel={ui.enlarge}
            closeLabel={ui.close}
          />
        ) : null}
      </div>

      {section && others.length > 0 ? (
        <nav aria-label={`${ui.more} ${section.title}`} className={styles.block}>
          <h3 className={styles.subheading}>
            {ui.more} {section.title}
          </h3>
          <div className={sharedStyles.tabs}>
            {others.map((other) => (
              <Link
                key={other.slug}
                className={sharedStyles.tab}
                to={`${ROUTES.help}/${other.slug}`}
              >
                {other[language].title}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </section>
  );
}
