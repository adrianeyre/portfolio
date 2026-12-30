/** The groups the Projects section is split into, in page order. */
export interface ProjectCategory {
  /** Matches `category` in `projects.json`, and `data-category` in the styles. */
  id: 'projects' | 'utils' | 'educational' | 'games';
  /** The element id, for links to the group. `#games` was a section of its own, so old links still land. */
  anchor: string;
  title: string;
  description: string;
  /** Label above the first entry, which is shown large. */
  kicker: string;
  /** What one entry, and several, are called. */
  singular: string;
  plural: string;
}

export const projectCategories: ProjectCategory[] = [
  {
    id: 'projects',
    anchor: 'projects-main',
    title: 'Projects',
    description: 'Applications, dashboards and websites, from a 3D office of AI agents to sites for local businesses.',
    kicker: 'Featured project',
    singular: 'project',
    plural: 'projects',
  },
  {
    id: 'utils',
    anchor: 'utils-and-skills',
    title: 'Utils & Skills',
    description: 'Developer tools, self-hosted utilities and skills for AI agents.',
    kicker: 'Featured tool',
    singular: 'tool',
    plural: 'tools',
  },
  {
    id: 'educational',
    anchor: 'educational',
    title: 'Educational',
    description: 'Interactive ways to learn, from the primary school curriculum to electronics, dinosaurs and the night sky.',
    kicker: 'Featured learning project',
    singular: 'learning project',
    plural: 'learning projects',
  },
  {
    id: 'games',
    anchor: 'games',
    title: 'Games',
    description: 'Arcade remakes, puzzles and originals. Most have a live demo you can play.',
    kicker: 'Featured game',
    singular: 'game',
    plural: 'games',
  },
];
