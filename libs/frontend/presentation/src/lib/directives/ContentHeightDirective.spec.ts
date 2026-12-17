// @vitest-environment jsdom

// #region Imports

import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ContentHeightDirective } from './ContentHeightDirective';

// #endregion

@Component({
  imports: [ContentHeightDirective],
  template: '<div symphonyContentHeight></div>',
})
class HostComponent {}

function render() {
  const frames = new Map<number, FrameRequestCallback>();
  let nextFrame = 0;
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    nextFrame += 1;
    frames.set(nextFrame, callback);
    return nextFrame;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((frame) => frames.delete(frame));
  const observers = { resize: vi.fn(), mutation: vi.fn(), disconnect: vi.fn() };
  // jsdom has no ResizeObserver; both observers are stubbed so each change is triggered directly.
  vi.stubGlobal(
    'ResizeObserver',
    vi.fn(function (callback: () => void) {
      observers.resize.mockImplementation(callback);
      return { observe: vi.fn(), disconnect: observers.disconnect };
    }),
  );
  vi.stubGlobal(
    'MutationObserver',
    vi.fn(function (callback: () => void) {
      observers.mutation.mockImplementation(callback);
      return { observe: vi.fn(), disconnect: observers.disconnect };
    }),
  );
  const fixture = TestBed.createComponent(HostComponent);
  const element = fixture.debugElement.query(By.directive(ContentHeightDirective));
  const directive = element.injector.get(ContentHeightDirective);
  // jsdom has no layout, so the host reports a fixed fractional content height.
  Object.defineProperty(element.nativeElement, 'scrollHeight', { value: 120.4 });
  const heights: number[] = [];
  directive.contentHeight.subscribe((height) => heights.push(height));
  fixture.detectChanges();
  const flush = (): void => {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((frame) => frame(0));
  };
  return { fixture, observers, heights, flush };
}

describe('ContentHeightDirective', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.restoreAllMocks());
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
  });

  it('reports the rounded-up content height on the frame after the first render', async () => {
    // arrange
    const { fixture, heights, flush } = render();
    await fixture.whenStable();
    // act
    flush();
    // assert
    expect(heights).toEqual([121]);
  });

  it('reports a burst of resizes and content changes once per frame', async () => {
    // arrange
    const { fixture, observers, heights, flush } = render();
    await fixture.whenStable();
    flush();
    // act
    observers.resize();
    observers.mutation();
    observers.resize();
    flush();
    // assert
    expect(heights).toEqual([121, 121]);
  });

  it('stops observing and drops a pending report when destroyed', async () => {
    // arrange
    const { fixture, observers, heights, flush } = render();
    await fixture.whenStable();
    flush();
    observers.resize();
    // act
    fixture.destroy();
    flush();
    // assert
    expect(observers.disconnect).toHaveBeenCalledTimes(2);
    expect(heights).toEqual([121]);
  });
});
