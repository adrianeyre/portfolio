import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import menuData from '../data/menu.json';
import { ThemeProvider } from '../theme/ThemeProvider';
import NavBar from './NavBar';

/*
 * The button is only drawn on small screens (styles.css), and jsdom loads no
 * stylesheet, so these cover the state it reports and what changes it.
 */
const setup = () => {
  render(
    <ThemeProvider>
      <NavBar />
      <main>
        <section id="projects">Projects section</section>
        <button type="button">Elsewhere</button>
      </main>
    </ThemeProvider>,
  );
  return { user: userEvent.setup(), menu: screen.getByRole('button', { name: 'Menu' }) };
};

describe('NavBar menu', () => {
  beforeEach(() => {
    // jsdom does not implement it.
    Element.prototype.scrollIntoView = () => {};
  });

  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('is a closed disclosure that names the list of every section', () => {
    const { menu } = setup();
    expect(menu).toHaveAttribute('aria-expanded', 'false');

    const list = document.getElementById(menu.getAttribute('aria-controls')!)!;
    expect(within(list).getAllByRole('link')).toHaveLength(menuData.length);
  });

  it('opens and closes from the button', async () => {
    const { user, menu } = setup();
    await user.click(menu);
    expect(menu).toHaveAttribute('aria-expanded', 'true');
    await user.click(menu);
    expect(menu).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on Escape and gives focus back to the button', async () => {
    const { user, menu } = setup();
    await user.click(menu);
    await user.tab();
    expect(screen.getByRole('link', { name: 'About' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(menu).toHaveAttribute('aria-expanded', 'false');
    expect(menu).toHaveFocus();
  });

  it('closes when a section is chosen, and moves focus there', async () => {
    const { user, menu } = setup();
    await user.click(menu);
    await user.click(screen.getByRole('link', { name: 'Projects' }));

    expect(menu).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById('projects')).toHaveFocus();
    expect(window.location.hash).toBe('#projects');
  });

  it('closes on a tap outside, or when focus leaves the header', async () => {
    const { user, menu } = setup();
    await user.click(menu);
    fireEvent.pointerDown(screen.getByText('Projects section'));
    expect(menu).toHaveAttribute('aria-expanded', 'false');

    await user.click(menu);
    fireEvent.focusIn(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(menu).toHaveAttribute('aria-expanded', 'false');
  });
});
