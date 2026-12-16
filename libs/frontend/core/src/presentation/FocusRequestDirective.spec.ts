// @vitest-environment jsdom

// #region Imports

import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { FocusRequestDirective } from './FocusRequestDirective';

// #endregion

@Component({
  imports: [FocusRequestDirective],
  template: '<button [symphonyFocusRequest]="$any(undefined)"></button>',
})
class HostComponent {}

function render(request = signal<unknown>(0)) {
  const frames: FrameRequestCallback[] = [];
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    frames.push(callback);
    return frames.length;
  });
  const fixture = TestBed.createComponent(HostComponent);
  const element = fixture.debugElement.query(By.directive(FocusRequestDirective));
  const directive = element.injector.get(FocusRequestDirective);
  // Vitest's JIT lacks the Angular build's signal-input transform. Keep the input reader
  // reactive; Electron exercises the real compiled input binding.
  vi.spyOn(directive, 'request').mockImplementation(() => request());
  const host: HTMLButtonElement = element.nativeElement;
  const flush = (): void => frames.splice(0).forEach((frame) => frame(0));
  return { fixture, host, request, flush };
}

describe('FocusRequestDirective', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => {
    vi.restoreAllMocks();
    // Vitest's JIT does not register signal inputs, so the test host binds none and the input
    // reader is spied instead; the AOT build checks the bound template above.
    TestBed.overrideComponent(HostComponent, {
      set: { template: '<button symphonyFocusRequest></button>' },
    });
  });
  afterEach(() => TestBed.resetTestingModule());

  it('focuses its host after the first render', async () => {
    // arrange
    const { fixture, host } = render();
    // act
    fixture.detectChanges();
    await fixture.whenStable();
    // assert
    expect(document.activeElement).toBe(host);
  });

  it('focuses its host again whenever the request changes', async () => {
    // arrange
    const { fixture, host, request } = render();
    fixture.detectChanges();
    await fixture.whenStable();
    host.blur();
    // act
    request.set(1);
    fixture.detectChanges();
    await fixture.whenStable();
    // assert
    expect(document.activeElement).toBe(host);
  });

  it('retries once on the next frame when the host does not take focus', async () => {
    // arrange
    const { fixture, host, flush } = render();
    vi.spyOn(host, 'matches').mockReturnValue(false);
    const focus = vi.spyOn(host, 'focus');
    fixture.detectChanges();
    await fixture.whenStable();
    // act
    flush();
    // assert
    expect(focus).toHaveBeenCalledTimes(2);
  });
});
