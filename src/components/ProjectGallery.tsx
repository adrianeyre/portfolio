import { useEffect, useId, useState } from 'react';
import { FaGithub } from 'react-icons/fa';
import { FiArrowUpRight } from 'react-icons/fi';
import Reveal from './Reveal';
import ProjectShot, { hostOf } from '../demos/ProjectShot';
import { useTheme } from '../theme/ThemeProvider';

interface ProjectLink {
  text: string;
  link: string;
}

/** A status badge from the project's README, such as CI, coverage or the latest release. */
interface ProjectBadge {
  /** What the badge reports, read out in place of the image. */
  label: string;
  /** The badge image, from shields.io so every badge shares one style. */
  image: string;
  link: string;
}

/** One entry of `projects.json`. */
export interface Project {
  title: string;
  /** The `id` of the category in `projectCategories.ts` it is listed under. */
  category: string;
  body: string;
  image: { filename: string };
  tags: { label: string }[];
  badges?: ProjectBadge[];
  links?: ProjectLink[];
}

/** How many grid cards show under the featured one before "Show all": one row of three. */
const INITIAL_GRID = 3;

/** Colours shields.io gives a bad or missing reading: failing, unknown, not found, no status. */
const UNHEALTHY_COLOURS = new Set(['red', 'critical', 'lightgrey', 'inactive', 'grey', 'gray']);

/** `https://img.shields.io/a/b?x=1` -> `https://img.shields.io/a/b.json?x=1`, the badge's reading as data. */
export const badgeJsonUrl = (image: string) => {
  const [path, query] = image.split('?');
  return `${path}.json${query === undefined ? '' : `?${query}`}`;
};

/**
 * One badge, shown only once its reading is healthy. A portfolio is not a
 * dashboard: a badge reading "failing", "unknown" or "not found" (a workflow
 * not merged yet, coverage not uploaded yet) stays out of the row, and
 * appears on its own once the repository's pipeline reports well.
 */
const Badge = ({ badge }: { badge: ProjectBadge }) => {
  const [healthy, setHealthy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(badgeJsonUrl(badge.image), { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : undefined))
      .then((reading?: { color?: string }) => {
        if (reading?.color && !UNHEALTHY_COLOURS.has(reading.color)) setHealthy(true);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [badge.image]);

  if (!healthy) return null;

  return (
    <li>
      <a href={badge.link} target="_blank" rel="noreferrer" aria-label={`${badge.label} (opens in a new tab)`}>
        <img
          src={badge.image}
          alt={badge.label}
          height={20}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setHealthy(false)}
        />
      </a>
    </li>
  );
};

const demoOf = (project: Project) => project.links?.find((link) => link.text !== 'Repo');
const repoOf = (project: Project) => project.links?.find((link) => link.text === 'Repo');

const ProjectCard = ({ project, kicker }: { project: Project; kicker?: string }) => {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const demo = demoOf(project);
  const repo = repoOf(project);
  const isLong = project.body.length > 220;
  const featured = kicker !== undefined;

  return (
    <article className={`project-card${featured ? ' featured' : ''}`}>
      <div className="project-shot-frame" role="img" aria-label={`Screenshot of ${project.title}`}>
        <ProjectShot src={project.image.filename} url={hostOf(demo?.link ?? repo?.link)} theme={theme} tall={featured} />
      </div>
      <div className="project-body">
        {featured && <span className="project-kicker">{kicker}</span>}
        <h4>{project.title}</h4>
        {project.badges && project.badges.length > 0 && (
          <ul className="badge-list" aria-label={`${project.title} status`}>
            {project.badges.map((badge) => (
              <Badge key={badge.label} badge={badge} />
            ))}
          </ul>
        )}
        <p id={bodyId} className={`project-text${open || !isLong ? '' : ' clamped'}`}>
          {project.body}
        </p>
        {isLong && (
          <button
            type="button"
            className="text-button"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Show less' : 'Read more'}
          </button>
        )}
        <ul className="tag-list" aria-label="Built with">
          {project.tags.map((tag) => (
            <li key={tag.label}>{tag.label}</li>
          ))}
        </ul>
        <div className="project-actions">
          {demo && (
            <a className="button button-primary button-small" href={demo.link} target="_blank" rel="noreferrer">
              Live demo
              <FiArrowUpRight aria-hidden="true" />
              <span className="visually-hidden"> of {project.title} (opens in a new tab)</span>
            </a>
          )}
          {repo && (
            <a className="button button-ghost button-small" href={repo.link} target="_blank" rel="noreferrer">
              <FaGithub aria-hidden="true" />
              Source
              <span className="visually-hidden"> code for {project.title} (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

interface ProjectGalleryProps {
  projects: Project[];
  /** Label above the first project, which is shown large. */
  kicker: string;
  /** Accessible name for the grid of the rest. */
  gridLabel: string;
  /** Plural noun for the "Show all" button, e.g. "projects" or "games". */
  noun: string;
}

/** The first project featured large, the rest in a grid that opens with "Show all". */
const ProjectGallery = ({ projects, kicker, gridLabel, noun }: ProjectGalleryProps) => {
  const [showAll, setShowAll] = useState(false);
  const [featured, ...rest] = projects;
  // A button that reveals a single card is not worth pressing, so show that card.
  const collapsible = rest.length > INITIAL_GRID + 1;
  const visible = showAll || !collapsible ? rest : rest.slice(0, INITIAL_GRID);

  return (
    <>
      <Reveal>
        <ProjectCard project={featured} kicker={kicker} />
      </Reveal>
      <ul className="project-grid" aria-label={gridLabel}>
        {visible.map((project, index) => (
          <li key={project.title}>
            <Reveal delay={(index % 3) * 0.08}>
              <ProjectCard project={project} />
            </Reveal>
          </li>
        ))}
      </ul>
      {collapsible && (
        <div className="section-more">
          <button
            type="button"
            className="button button-ghost"
            aria-expanded={showAll}
            onClick={() => setShowAll((value) => !value)}
          >
            {showAll ? `Show fewer ${noun}` : `Show all ${projects.length} ${noun}`}
          </button>
        </div>
      )}
    </>
  );
};

export default ProjectGallery;
