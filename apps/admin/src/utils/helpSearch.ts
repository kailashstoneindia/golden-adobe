import type { HelpJob, HelpTable } from '@/types/help.types';

const wordsOf = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean);

const hasAll = (text: string, words: string[]) => {
  const haystack = text.toLowerCase();
  return words.every((word) => haystack.includes(word));
};

// Every word must appear. Both languages are searched whichever one is shown,
// so "refund" and "paisa wapas" find the same job. Title and keyword matches
// come before jobs that only mention the words.
export function searchHelpJobs(jobs: HelpJob[], query: string): HelpJob[] {
  const words = wordsOf(query);
  const isMain = (job: HelpJob) =>
    hasAll([job.en.title, job.hi.title, job.keywords].join(' '), words);
  const matches = jobs.filter((job) => hasAll(JSON.stringify(job), words));
  return [...matches.filter(isMain), ...matches.filter((job) => !isMain(job))];
}

export function searchHelpTables(tables: HelpTable[], query: string): HelpTable[] {
  const words = wordsOf(query);
  return tables
    .map((table) => ({
      ...table,
      rows: table.rows.filter((row) => hasAll([row.term, row.en, row.hi].join(' '), words)),
    }))
    .filter((table) => table.rows.length > 0);
}
