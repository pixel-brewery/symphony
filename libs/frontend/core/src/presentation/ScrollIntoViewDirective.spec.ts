// @vitest-environment jsdom

// #region Imports

import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ScrollIntoViewDirective } from './ScrollIntoViewDirective';

// #endregion

@Component({
  imports: [ScrollIntoViewDirective],
  template: '<div [symphonyScrollIntoView]="$any(undefined)"></div>',
})
class HostComponent {}

function render(active = signal(false)) {
  const fixture = TestBed.createComponent(HostComponent);
  const element = fixture.debugElement.query(By.directive(ScrollIntoViewDirective));
  const directive = element.injector.get(ScrollIntoViewDirective);
  // Vitest's JIT lacks the Angular build's signal-input transform. Keep the input reader
  // reactive; Electron exercises the real compiled input binding.
  vi.spyOn(directive, 'active').mockImplementation(() => active());
  const host: HTMLElement = element.nativeElement;
  const scrollIntoView = vi.fn();
  host.scrollIntoView = scrollIntoView;
  return { fixture, active, scrollIntoView };
}

describe('ScrollIntoViewDirective', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => {
    vi.restoreAllMocks();
    // Vitest's JIT does not register signal inputs, so the test host binds none and the input
    // reader is spied instead; the AOT build checks the bound template above.
    TestBed.overrideComponent(HostComponent, {
      set: { template: '<div symphonyScrollIntoView></div>' },
    });
  });
  afterEach(() => TestBed.resetTestingModule());

  it('scrolls its active host to the nearest visible position after a render', async () => {
    // arrange
    const { fixture, scrollIntoView } = render(signal(true));
    // act
    fixture.detectChanges();
    await fixture.whenStable();
    // assert
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
  });

  it('leaves an inactive host in place and scrolls it once it becomes active', async () => {
    // arrange
    const { fixture, active, scrollIntoView } = render();
    fixture.detectChanges();
    await fixture.whenStable();
    const scrolledWhileInactive = scrollIntoView.mock.calls.length;
    // act
    active.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    // assert
    expect(scrolledWhileInactive).toBe(0);
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
  });
});
