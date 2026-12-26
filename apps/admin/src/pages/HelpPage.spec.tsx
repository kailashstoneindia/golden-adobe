import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { matchPath, MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import { helpImageUrl } from '@/components/help/HelpScreenshot';
import { HELP_LINKS } from '@/constants/helpLinks';
import { HIRE_REQUEST_STATUS_LABELS } from '@/constants/labels';
import { ORDER_STATUS_LABELS } from '@/constants/order.constants';
import { ROUTES } from '@/constants/routes';
import { dailyChecklist, findHelpJob, helpJobs, helpSections, helpTables } from '@/content/help';
import { searchHelpJobs } from '@/utils/helpSearch';

import { HelpPage } from './HelpPage';
import { HelpTopicPage } from './HelpTopicPage';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={ROUTES.help} element={<HelpPage />} />
        <Route path={ROUTES.helpTopic} element={<HelpTopicPage />} />
      </Routes>
    </MemoryRouter>,
  );

const slugs = (query: string) => searchHelpJobs(helpJobs, query).map((job) => job.slug);

beforeEach(() => localStorage.clear());

describe('help content', () => {
  it('has the same steps and boxes in both languages', () => {
    for (const { slug, en, hi } of helpJobs) {
      expect(hi.steps.length, slug).toBe(en.steps.length);
      expect(Boolean(hi.care), slug).toBe(Boolean(en.care));
      expect(Boolean(hi.next), slug).toBe(Boolean(en.next));
    }
  });

  it('has unique slugs, real screenshots and no dead links', () => {
    expect(new Set(helpJobs.map((job) => job.slug)).size).toBe(helpJobs.length);
    for (const job of helpJobs) {
      if (job.image) expect(helpImageUrl(job.image), job.slug).toBeTruthy();
    }
    const text = JSON.stringify([helpJobs, helpTables]);
    const linked = [...text.matchAll(/\]\(([\w-]+)\)/g)].map((match) => match[1]);
    for (const slug of [...linked, ...dailyChecklist]) {
      expect(findHelpJob(slug), slug).toBeDefined();
    }
  });

  it('covers every screen, and each screen’s help link leads somewhere', () => {
    const notScreens: string[] = [
      ROUTES.login,
      ROUTES.register,
      ROUTES.approvals,
      ROUTES.approvalsArtisans,
      ROUTES.help,
      ROUTES.helpTopic,
    ];
    // Their help ships with the new catalog screens (decision 0064).
    const notCoveredYet: string[] = [
      ROUTES.catalogCategories,
      ROUTES.catalogProducts,
      ROUTES.catalogImport,
      ROUTES.catalogReview,
    ];
    notScreens.push(...notCoveredYet);
    for (const route of Object.values(ROUTES).filter((path) => !notScreens.includes(path))) {
      const link = HELP_LINKS[route];
      expect(link, route).toBeDefined();
      const [path, sectionId] = link.split('#');
      const slug = matchPath(ROUTES.helpTopic, path)?.params.slug;
      if (slug) expect(findHelpJob(slug), route).toBeDefined();
      if (sectionId) expect(helpSections.map(({ id }) => id)).toContain(sectionId);
    }
  });

  it('explains every order and hire request status the screens show', () => {
    const terms = helpTables.flatMap((table) => table.rows.map((row) => row.term)).join(' / ');
    for (const label of [
      ...Object.values(ORDER_STATUS_LABELS),
      ...Object.values(HIRE_REQUEST_STATUS_LABELS),
    ]) {
      expect(terms).toContain(label);
    }
  });
});

describe('help search', () => {
  it('finds a job by everyday words in either language', () => {
    expect(slugs('refund')[0]).toBe('refund-order');
    expect(slugs('money back')).toEqual(['refund-order']);
    expect(slugs('paisa wapas')).toContain('refund-order');
    expect(slugs('driver')).toContain('assign-driver');
  });
});

describe('HelpPage', () => {
  it('filters as you type and says when nothing matches', async () => {
    renderAt('/help');
    const search = screen.getByRole('searchbox');

    await userEvent.type(search, 'money back');
    expect(screen.getByRole('link', { name: /Refund an order/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Assign a driver/ })).not.toBeInTheDocument();

    await userEvent.clear(search);
    await userEvent.type(search, 'zzzz');
    expect(screen.getByText('Nothing found')).toBeInTheDocument();
  });

  it('remembers the language and today’s ticks', async () => {
    renderAt('/help');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Review a hire request' }));
    await userEvent.click(screen.getByRole('button', { name: 'Hinglish' }));
    cleanup();

    renderAt('/help');
    expect(screen.getByRole('heading', { name: 'Aaj aapko kya karna hai?' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Hire request dekhein' })).toBeChecked();
  });
});

describe('HelpTopicPage', () => {
  it('shows the steps, the warning and a link to the screen', () => {
    renderAt('/help/refund-order');
    expect(screen.getByRole('heading', { name: 'Refund an order' })).toBeInTheDocument();
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(4);
    expect(screen.getByText('Be careful.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open this screen' })).toHaveAttribute(
      'href',
      '/orders',
    );
  });

  it('offers a way back from an unknown job', () => {
    renderAt('/help/no-such-job');
    expect(screen.getByText('This help page does not exist.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /All help/ })).toHaveAttribute('href', '/help');
  });
});
