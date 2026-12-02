import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProjectGallery, { badgeJsonUrl, type Project } from './ProjectGallery';
import { ThemeProvider } from '../theme/ThemeProvider';
import gamesData from '../data/games.json';
import projectsData from '../data/projects.json';

const project = (overrides: Partial<Project> = {}): Project => ({
  title: 'Example',
  body: 'An example project.',
  image: { filename: '/images/projects/portfolio.png' },
  tags: [{ label: 'TypeScript' }],
  ...overrides,
});

/** Answer each badge's shields.io JSON request with the colour its URL names. */
const stubShields = (colours: Record<string, string>) => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const name = Object.keys(colours).find((key) => String(url).includes(key));
    return new Response(JSON.stringify({ color: name ? colours[name] : 'red' }));
  });
};

const renderGallery = (projects: Project[]) =>
  render(
    <ThemeProvider>
      <ProjectGallery projects={projects} kicker="Latest" gridLabel="More" noun="projects" />
    </ThemeProvider>,
  );

describe('ProjectGallery badges', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('asks shields.io for the reading behind each badge', () => {
    expect(badgeJsonUrl('https://img.shields.io/codecov/c/github/a/b/main?label=coverage')).toBe(
      'https://img.shields.io/codecov/c/github/a/b/main.json?label=coverage',
    );
    expect(badgeJsonUrl('https://img.shields.io/badge/node-%3E%3D26-339933')).toBe(
      'https://img.shields.io/badge/node-%3E%3D26-339933.json',
    );
  });

  it('shows each healthy badge as a link named by its label', async () => {
    stubShields({ 'ci.svg': 'brightgreen', 'v.svg': 'blue' });
    renderGallery([
      project({
        badges: [
          { label: 'CI status', image: 'https://img.shields.io/ci.svg', link: 'https://example.com/ci' },
          { label: 'Latest release', image: 'https://img.shields.io/v.svg', link: 'https://example.com/v' },
        ],
      }),
    ]);

    const list = screen.getByRole('list', { name: 'Example status' });
    const links = await within(list).findAllByRole('link');

    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAccessibleName('CI status (opens in a new tab)');
    expect(links[0]).toHaveAttribute('href', 'https://example.com/ci');
  });

  it('leaves out a badge reading failing, unknown or not found', async () => {
    stubShields({ 'ci.svg': 'brightgreen', 'cov.svg': 'lightgrey', 'pages.svg': 'red' });
    renderGallery([
      project({
        badges: [
          { label: 'CI status', image: 'https://img.shields.io/ci.svg', link: 'https://example.com/ci' },
          { label: 'Coverage', image: 'https://img.shields.io/cov.svg', link: 'https://example.com/cov' },
          { label: 'Pages', image: 'https://img.shields.io/pages.svg', link: 'https://example.com/pages' },
        ],
      }),
    ]);

    expect(await screen.findByAltText('CI status')).toBeInTheDocument();
    expect(screen.queryByAltText('Coverage')).not.toBeInTheDocument();
    expect(screen.queryByAltText('Pages')).not.toBeInTheDocument();
  });

  it('drops a badge whose image fails to load', async () => {
    stubShields({ 'ci.svg': 'brightgreen', 'cov.svg': 'brightgreen' });
    renderGallery([
      project({
        badges: [
          { label: 'CI status', image: 'https://img.shields.io/ci.svg', link: 'https://example.com/ci' },
          { label: 'Coverage', image: 'https://img.shields.io/cov.svg', link: 'https://example.com/cov' },
        ],
      }),
    ]);

    fireEvent.error(await screen.findByAltText('Coverage'));

    const list = screen.getByRole('list', { name: 'Example status' });
    expect(within(list).getAllByRole('link')).toHaveLength(1);
    expect(screen.queryByAltText('Coverage')).not.toBeInTheDocument();
  });

  it('renders no badge row for a project without badges', () => {
    renderGallery([project()]);

    expect(screen.queryByRole('list', { name: 'Example status' })).not.toBeInTheDocument();
  });
});

/*
 * Badge labels are the React keys and the images' alt text, so a repeated
 * label would both collide and read out twice; and a badge that is not on
 * shields.io would break the row's single style.
 */
describe.each([
  ['projects.json', projectsData as Project[]],
  ['games.json', gamesData as Project[]],
])('%s badges', (_name, data) => {
  it.each(data.filter((entry) => entry.badges).map((entry) => [entry.title, entry.badges!] as const))(
    '%s has unique labels and shields.io images',
    (_title, badges) => {
      const labels = badges.map((badge) => badge.label);

      expect(new Set(labels).size).toBe(labels.length);
      badges.forEach((badge) => {
        expect(badge.image).toMatch(/^https:\/\/img\.shields\.io\//);
        expect(badge.link).toMatch(/^https:\/\//);
      });
    },
  );
});
