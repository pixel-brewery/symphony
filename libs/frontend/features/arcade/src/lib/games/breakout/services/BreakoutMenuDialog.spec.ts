// @vitest-environment jsdom

// #region Imports

import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { DialogService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { Subject } from 'rxjs';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { BreakoutMenuDialog } from './BreakoutMenuDialog';

// #endregion

vi.mock('../views/BreakoutMenuDialogView', () => ({
  BreakoutMenuDialogView: class BreakoutMenuDialogView {},
}));

describe('BreakoutMenuDialog', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  beforeEach(() => {
    TestBed.resetTestingModule();
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });
  });
  afterEach(() => vi.unstubAllGlobals());
  afterAll(() => TestBed.resetTestEnvironment());

  function arrange() {
    const closed = new Subject<{ reason: string; result?: unknown }>();
    const detachments = new Subject<void>();
    const overlayElement = document.createElement('div');
    const show = vi.fn(() => ({
      closed,
      overlayRef: { detachments: () => detachments, overlayElement },
    }));
    TestBed.configureTestingModule({
      providers: [{ provide: DialogService, useValue: { show } }],
    });
    return { dialog: TestBed.inject(BreakoutMenuDialog), closed, detachments, show };
  }

  it('reports the confirmed decision only after the overlay has detached', () => {
    // arrange
    const { dialog, closed, detachments } = arrange();
    const settled = vi.fn();
    const setup = { variation: '1', players: '1', difficultyA: 'A', difficultyB: 'A' } as const;

    // act
    dialog.open({ canContinue: true, setup }, settled);
    closed.next({ reason: 'positive', result: { action: 'continue' } });
    const beforeDetach = settled.mock.calls.length;
    detachments.next();

    // assert
    expect(beforeDetach).toBe(0);
    expect(settled).toHaveBeenCalledExactlyOnceWith({ action: 'continue' });
  });

  it('reports no decision when the menu is dismissed', () => {
    // arrange
    const { dialog, closed, detachments } = arrange();
    const settled = vi.fn();
    const setup = { variation: '1', players: '1', difficultyA: 'A', difficultyB: 'A' } as const;

    // act
    dialog.open({ canContinue: false, setup }, settled);
    closed.next({ reason: 'none', result: { action: 'continue' } });
    detachments.next();

    // assert
    expect(settled).toHaveBeenCalledExactlyOnceWith(undefined);
  });
});
