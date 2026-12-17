// @vitest-environment jsdom

// #region Imports

import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ActionLogRevealDirective } from './ActionLogRevealDirective';

// #endregion

@Component({
  imports: [ActionLogRevealDirective],
  template: `
    <div symphonyActionLogReveal>
      <section test-id="action-detail-job-build" tabindex="-1"></section>
    </div>
  `,
})
class HostComponent {}

/** A layout box, since jsdom has no layout. */
function box(top: number, height: number): DOMRect {
  return DOMRect.fromRect({ x: 0, y: top, width: 100, height });
}

function render(job: DOMRect) {
  const fixture = TestBed.createComponent(HostComponent);
  fixture.detectChanges();
  const element = fixture.debugElement.query(By.directive(ActionLogRevealDirective));
  const directive = element.injector.get(ActionLogRevealDirective);
  const log: HTMLElement = element.nativeElement;
  const section = log.querySelector<HTMLElement>('[test-id="action-detail-job-build"]');
  if (!section) throw new Error('The job section did not render.');
  Object.defineProperty(log, 'scrollTop', { value: 500, writable: true });
  vi.spyOn(log, 'getBoundingClientRect').mockReturnValue(box(100, 200));
  vi.spyOn(section, 'getBoundingClientRect').mockReturnValue(job);
  return { directive, log, section };
}

describe('ActionLogRevealDirective', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.restoreAllMocks());
  afterEach(() => TestBed.resetTestingModule());

  it('focuses a job above the log and scrolls up to its top edge', () => {
    // arrange
    const { directive, log, section } = render(box(40, 40));
    // act
    directive.reveal('build');
    // assert
    expect(document.activeElement).toBe(section);
    expect(log.scrollTop).toBe(440);
  });

  it('scrolls down only as far as a job below the log needs', () => {
    // arrange
    const { directive, log } = render(box(280, 60));
    // act
    directive.reveal('build');
    // assert
    expect(log.scrollTop).toBe(540);
  });

  it('aligns the top edge of a job that is taller than the log', () => {
    // arrange
    const { directive, log } = render(box(150, 250));
    // act
    directive.reveal('build');
    // assert
    expect(log.scrollTop).toBe(550);
  });

  it('leaves the log alone for a job it does not contain', () => {
    // arrange
    const { directive, log, section } = render(box(40, 40));
    // act
    directive.reveal('deploy');
    // assert
    expect(document.activeElement).not.toBe(section);
    expect(log.scrollTop).toBe(500);
  });
});
