import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Gamepad2, GraduationCap, Layers, Wrench, type LucideIcon } from 'lucide-react';
import ProjectGallery, { type Project } from '../components/ProjectGallery';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { projectCategories, type ProjectCategory } from '../data/projectCategories';
import projectsData from '../data/projects.json';

const ICONS: Record<ProjectCategory['id'], LucideIcon> = {
  projects: Layers,
  utils: Wrench,
  educational: GraduationCap,
  games: Gamepad2,
};

const groups = projectCategories.map((category) => {
  const projects = (projectsData as Project[]).filter((project) => project.category === category.id);
  return {
    ...category,
    projects,
    Icon: ICONS[category.id],
    count: `${projects.length} ${projects.length === 1 ? category.singular : category.plural}`,
  };
});

/** The category a `#games`-style address names, if any. */
const categoryInHash = () => groups.find((group) => `#${group.anchor}` === window.location.hash)?.id;

/**
 * Every project, split into categories. The tiles are tabs: one category shows
 * at a time, starting with Projects. The hidden panels stay in the page, so
 * they are still there for a crawler and keep their "Show all" state.
 */
const Projects = () => {
  const [selected, setSelected] = useState<ProjectCategory['id']>(() => categoryInHash() ?? groups[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const followHash = () => setSelected((current) => categoryInHash() ?? current);
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, []);

  const select = (index: number) => {
    setSelected(groups[index].id);
    // Keeps the address shareable without adding a Back step for every tab.
    // The first category is what `#projects`, the section's own address, opens on.
    const anchor = index === 0 ? 'projects' : groups[index].anchor;
    window.history.replaceState(window.history.state, '', `#${anchor}`);
  };

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const last = groups.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="projects" className="section">
      <Reveal>
        <SectionHeader
          tag="Projects"
          title="Recent Work"
          intro="Four kinds of work. Pick a category to see what is in it."
        />
      </Reveal>
      <div className="category-picker" role="tablist" aria-label="Project categories">
        {groups.map(({ id, anchor, title, count, Icon }, index) => (
          <button
            key={id}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${anchor}-tab`}
            className="category-tile"
            data-category={id}
            aria-selected={id === selected}
            aria-controls={anchor}
            tabIndex={id === selected ? 0 : -1}
            onClick={() => select(index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <span className="category-icon">
              <Icon size={22} aria-hidden="true" />
            </span>
            <span className="category-name">{title}</span>
            <span className="category-count">{count}</span>
          </button>
        ))}
      </div>
      {groups.map(({ id, anchor, title, description, kicker, plural, count, projects, Icon }) => (
        <div
          key={id}
          id={anchor}
          role="tabpanel"
          className="category-group"
          data-category={id}
          aria-labelledby={`${anchor}-tab`}
          hidden={id !== selected}
        >
          <header className="category-header">
            <span className="category-icon">
              <Icon size={22} aria-hidden="true" />
            </span>
            <div>
              <div className="category-heading">
                <h3>{title}</h3>
                <span className="category-count">{count}</span>
              </div>
              <p>{description}</p>
            </div>
          </header>
          <ProjectGallery projects={projects} kicker={kicker} gridLabel={`More ${plural}`} noun={plural} />
        </div>
      ))}
    </section>
  );
};

export default Projects;
