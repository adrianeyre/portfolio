import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import Projects from './Projects';
import { projectCategories } from '../data/projectCategories';
import projectsData from '../data/projects.json';
import { ThemeProvider } from '../theme/ThemeProvider';

const titlesIn = (category: string) =>
  projectsData.filter((project) => project.category === category).map((project) => project.title);

const renderProjects = () =>
  render(
    <ThemeProvider>
      <Projects />
    </ThemeProvider>,
  );

describe('project categories', () => {
  beforeEach(() => window.history.replaceState(null, '', '/'));

  // A typo in `category` would otherwise drop the project from the page silently.
  it('files every project under a category that exists', () => {
    const ids: string[] = projectCategories.map((category) => category.id);

    expect(projectsData.filter((project) => !ids.includes(project.category))).toEqual([]);
  });

  it('files the tools and the learning projects where they belong', () => {
    expect(titlesIn('utils')).toEqual([
      'Lanewise',
      'Review Loop',
      'Agent Usage Widget',
      'Skills',
      'Lookout',
      'Email Platform',
    ]);
    expect(titlesIn('educational')).toEqual(['Wizzaroo', 'Sparkbench', 'Learn', 'Gazer', 'Dinoverse']);
  });

  it('opens on Projects, with the other categories hidden', () => {
    renderProjects();
    const tabs = screen.getAllByRole('tab');

    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false', 'false']);
    projectCategories.forEach((category, index) => {
      expect(tabs[index]).toHaveTextContent(`${category.title}${titlesIn(category.id).length} `);
    });
    expect(screen.getAllByRole('tabpanel')).toEqual([screen.getByRole('tabpanel', { name: /^Projects/ })]);
  });

  it('shows only the category that is picked', async () => {
    renderProjects();
    await userEvent.click(screen.getByRole('tab', { name: /^Games/ }));

    expect(screen.getAllByRole('tabpanel')).toEqual([screen.getByRole('tabpanel', { name: /^Games/ })]);
    expect(window.location.hash).toBe('#games');
  });

  it('moves between categories with the arrow keys', async () => {
    renderProjects();
    await userEvent.click(screen.getByRole('tab', { name: /^Projects/ }));
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: /^Games/ })).toHaveFocus();
    expect(screen.getByRole('tabpanel', { name: /^Games/ })).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('tabpanel', { name: /^Utils & Skills/ })).toBeInTheDocument();
  });

  it('opens the category named in the address', () => {
    window.history.replaceState(null, '', '#games');
    renderProjects();

    expect(screen.getByRole('tabpanel', { name: /^Games/ })).toBeInTheDocument();
  });

  it('shows a category whole rather than hide a single card', async () => {
    renderProjects();
    await userEvent.click(screen.getByRole('tab', { name: /^Educational/ }));
    const panel = within(screen.getByRole('tabpanel'));

    expect(panel.getByRole('heading', { name: 'Dinoverse' })).toBeInTheDocument();
    expect(panel.queryByRole('button', { name: /Show all/ })).not.toBeInTheDocument();
  });

  it('links Skills to its site and its source', async () => {
    renderProjects();
    await userEvent.click(screen.getByRole('tab', { name: /^Utils & Skills/ }));
    const panel = within(screen.getByRole('tabpanel'));

    expect(panel.getByRole('heading', { name: 'Skills' })).toBeInTheDocument();
    expect(panel.getByRole('link', { name: /Live demo ?of Skills/ })).toHaveAttribute('href', 'https://skills.adrianeyre.co.uk');
    expect(panel.getByRole('link', { name: /Source ?code for Skills/ })).toHaveAttribute('href', 'https://github.com/adrianeyre/skills');
  });
});
