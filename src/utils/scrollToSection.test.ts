import { beforeEach, describe, expect, it, vi } from 'vitest';
import { scrollToSection, setAddress } from './scrollToSection';

describe('scrollToSection', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    document.body.innerHTML = '<section id="projects"></section>';
    document.getElementById('projects')!.scrollIntoView = vi.fn();
  });

  it('puts the section in the address, once', () => {
    const entries = window.history.length;
    scrollToSection('projects');
    scrollToSection('projects');

    expect(window.location.pathname + window.location.hash).toBe('/#projects');
    expect(window.history.length).toBe(entries + 1);
    expect(document.getElementById('projects')).toHaveFocus();
  });

  it('leaves the address alone when there is no such section', () => {
    scrollToSection('missing');
    expect(window.location.hash).toBe('');
  });

  it('clears the section for the top of the page', () => {
    scrollToSection('projects');
    setAddress('');
    expect(window.location.href).not.toContain('#');
  });
});
