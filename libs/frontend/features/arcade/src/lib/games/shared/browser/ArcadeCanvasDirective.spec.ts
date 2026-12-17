// @vitest-environment jsdom

// #region Imports

import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeCanvasDirective } from './ArcadeCanvasDirective';
import type { IArcadeCanvasBinding } from './IArcadeCanvasBinding';
import type { IArcadeCanvasOptions } from './IArcadeCanvasOptions';

const controller = vi.hoisted(() => ({
  options: undefined as IArcadeCanvasOptions<'fire'> | undefined,
  dispose: vi.fn(),
  releaseInputs: vi.fn(),
  focus: vi.fn(),
}));

vi.mock('./ArcadeCanvasController', () => ({
  ArcadeCanvasController: class ArcadeCanvasControllerStub {
    public readonly dispose = controller.dispose;
    public readonly releaseInputs = controller.releaseInputs;
    public readonly focus = controller.focus;

    public constructor(options: IArcadeCanvasOptions<'fire'>) {
      controller.options = options;
    }
  },
}));

// #endregion

const binding: IArcadeCanvasBinding<string> = {
  inputs: { Space: 'fire' },
  isActive: () => true,
  onAdvance: vi.fn(),
  onDraw: vi.fn(),
  onInput: vi.fn(),
  onPause: vi.fn(),
  onTogglePause: vi.fn(),
};

@Component({
  imports: [ArcadeCanvasDirective],
  template: '<canvas [symphonyArcadeCanvas]="$any(undefined)"></canvas>',
})
class HostComponent {}

function render(released = signal(false), focusRequest = signal(0)) {
  const fixture = TestBed.createComponent(HostComponent);
  const directive = fixture.debugElement
    .query(By.directive(ArcadeCanvasDirective))
    .injector.get(ArcadeCanvasDirective);
  // Vitest's JIT lacks the Angular build's signal-input transform. Keep the input readers
  // reactive; Electron exercises the real compiled input bindings.
  vi.spyOn(directive, 'binding').mockImplementation(() => binding);
  vi.spyOn(directive, 'inputsReleased').mockImplementation(() => released());
  vi.spyOn(directive, 'focusRequest').mockImplementation(() => focusRequest());
  fixture.detectChanges();
  return { fixture, directive, released, focusRequest };
}

describe('ArcadeCanvasDirective', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => {
    vi.clearAllMocks();
    controller.options = undefined;
    // Vitest's JIT does not register signal inputs, so the test host binds none and the input
    // readers are spied instead; the AOT build checks the bound template above.
    TestBed.overrideComponent(HostComponent, {
      set: { template: '<canvas symphonyArcadeCanvas></canvas>' },
    });
  });
  afterEach(() => TestBed.resetTestingModule());

  it('starts the shared controller on the rendered canvas with the presenter binding', async () => {
    // arrange
    const { fixture } = render();
    // act
    await fixture.whenStable();
    // assert
    const canvas = fixture.nativeElement.querySelector('canvas');
    expect(controller.options).toEqual({ ...binding, canvas });
  });

  it('releases held inputs when the presenter asks for it', async () => {
    // arrange
    const { fixture, released } = render();
    await fixture.whenStable();
    // act
    released.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    // assert
    expect(controller.releaseInputs).toHaveBeenCalledOnce();
  });

  it('focuses the playfield after the current event and disposes with the host', async () => {
    // arrange
    const { fixture, directive } = render();
    await fixture.whenStable();
    // act
    directive.focus();
    await Promise.resolve();
    fixture.destroy();
    // assert
    expect(controller.focus).toHaveBeenCalledOnce();
    expect(controller.dispose).toHaveBeenCalledOnce();
  });

  it('focuses the playfield when the presenter requests it, not on the first render', async () => {
    // arrange
    const { fixture, focusRequest } = render();
    await fixture.whenStable();
    await Promise.resolve();
    const initialFocus = controller.focus.mock.calls.length;
    // act
    focusRequest.set(1);
    fixture.detectChanges();
    await fixture.whenStable();
    await Promise.resolve();
    // assert
    expect(initialFocus).toBe(0);
    expect(controller.focus).toHaveBeenCalledOnce();
  });
});
