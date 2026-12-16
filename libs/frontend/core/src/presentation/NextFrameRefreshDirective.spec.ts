// @vitest-environment jsdom

// #region Imports

import '@angular/compiler';
import { ChangeDetectorRef, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextFrameRefreshDirective } from './NextFrameRefreshDirective';

// #endregion

@Component({
  imports: [NextFrameRefreshDirective],
  template: '<div symphonyNextFrameRefresh></div>',
})
class HostComponent {}

function render(trigger = signal<unknown>(undefined)) {
  const frames: FrameRequestCallback[] = [];
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    frames.push(callback);
    return frames.length;
  });
  const fixture = TestBed.createComponent(HostComponent);
  const element = fixture.debugElement.query(By.directive(NextFrameRefreshDirective));
  const directive = element.injector.get(NextFrameRefreshDirective);
  const viewRef = Object.getPrototypeOf(
    element.injector.get(ChangeDetectorRef),
  ) as ChangeDetectorRef;
  const detectChanges = vi.spyOn(viewRef, 'detectChanges');
  let refreshes = 0;
  // Vitest's JIT lacks the Angular build's signal-input transform. Keep the input reader
  // reactive; Electron exercises the real compiled input binding.
  vi.spyOn(directive, 'trigger').mockImplementation(() => trigger());
  fixture.detectChanges();
  const flush = (): void => {
    const before = detectChanges.mock.calls.length;
    frames.splice(0).forEach((frame) => frame(0));
    refreshes += detectChanges.mock.calls.length - before;
  };
  return { fixture, trigger, flush, refreshes: () => refreshes };
}

describe('NextFrameRefreshDirective', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.restoreAllMocks());
  afterEach(() => TestBed.resetTestingModule());

  it('checks its View again on the frame after the first render and after every change', async () => {
    // arrange
    const { fixture, trigger, flush, refreshes } = render(signal<unknown>(['a']));
    await fixture.whenStable();
    flush();
    // act
    trigger.set(['b']);
    fixture.detectChanges();
    await fixture.whenStable();
    flush();
    // assert
    expect(refreshes()).toBe(2);
  });

  it('skips the pass while the trigger is false', async () => {
    // arrange
    const { fixture, flush, refreshes } = render(signal<unknown>(false));
    // act
    await fixture.whenStable();
    flush();
    // assert
    expect(refreshes()).toBe(0);
  });

  it('does not check a View that was destroyed before the frame', async () => {
    // arrange
    const { fixture, flush, refreshes } = render();
    await fixture.whenStable();
    // act
    fixture.destroy();
    flush();
    // assert
    expect(refreshes()).toBe(0);
  });
});
