export type HelpLanguage = 'en' | 'hi';

export type HelpBothLanguages = Record<HelpLanguage, string>;

// Text may use **bold** for button names and [label](job-slug) for links to
// another help job. See HelpText.
export type HelpJobText = {
  title: string;
  why: string;
  steps: string[];
  care?: string;
  next?: string;
};

// An error message as the screen shows it, and what to do about it.
export type HelpProblem = { message: string } & HelpBothLanguages;

export type HelpJob = {
  slug: string;
  // The screen the job is done on.
  route: string;
  menuPath: string;
  // Extra search words, in either language.
  keywords: string;
  // File name in assets/help, without the extension.
  image?: string;
  imageAlt?: string;
  en: HelpJobText;
  hi: HelpJobText;
  problems?: HelpProblem[];
};

export type HelpSection = {
  id: string;
  title: string;
  lead: HelpBothLanguages;
  jobs: HelpJob[];
};

export type HelpTable = {
  title: HelpBothLanguages;
  rows: ({ term: string } & HelpBothLanguages)[];
};

export type HelpFlowStep = { isAdminStep: boolean } & Record<
  HelpLanguage,
  { title: string; text: string }
>;

export type HelpUiText = Record<
  | 'title'
  | 'intro'
  | 'search'
  | 'menu'
  | 'care'
  | 'open'
  | 'back'
  | 'enlarge'
  | 'close'
  | 'more'
  | 'start'
  | 'startLead'
  | 'dayTitle'
  | 'dayWhy'
  | 'flowTitle'
  | 'flowWhy'
  | 'lookup'
  | 'noneTitle'
  | 'noneText'
  | 'missing',
  string
>;
