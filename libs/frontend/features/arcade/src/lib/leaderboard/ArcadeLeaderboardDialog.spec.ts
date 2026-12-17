// @vitest-environment jsdom

// #region Imports

import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { DialogService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeLeaderboardDialog } from './ArcadeLeaderboardDialog';

// #endregion

vi.mock('./ArcadeLeaderboardDialogView', () => ({
  ArcadeLeaderboardDialogView: class ArcadeLeaderboardDialogView {},
}));

describe('ArcadeLeaderboardDialog', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  beforeEach(() => TestBed.resetTestingModule());
  afterAll(() => TestBed.resetTestEnvironment());

  it('shows the supplied results in a dismissible dialog', () => {
    // arrange
    const show = vi.fn();
    TestBed.configureTestingModule({
      providers: [{ provide: DialogService, useValue: { show } }],
    });
    const dialog = TestBed.inject(ArcadeLeaderboardDialog);

    // act
    dialog.open([]);

    // assert
    expect(show).toHaveBeenCalledExactlyOnceWith(
      expect.anything(),
      expect.objectContaining({
        data: { entries: [] },
        clickOutsideToClose: true,
        pressEscapeToClose: true,
      }),
    );
  });
});
