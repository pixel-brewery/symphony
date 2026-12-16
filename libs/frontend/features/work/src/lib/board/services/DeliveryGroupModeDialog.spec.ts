// @vitest-environment jsdom

// #region Imports

import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { DialogService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { of } from 'rxjs';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { DeliveryGroupModeDialog } from './DeliveryGroupModeDialog';

// #endregion

vi.mock('../views/dialogs/DeliveryGroupModeDialogView', () => ({
  DeliveryGroupModeDialogView: class DeliveryGroupModeDialogView {},
}));

describe('DeliveryGroupModeDialog', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  beforeEach(() => TestBed.resetTestingModule());
  afterAll(() => TestBed.resetTestEnvironment());

  function arrange(outcome: { reason: string; result?: unknown }) {
    const show = vi.fn(() => ({ closed: of(outcome) }));
    TestBed.configureTestingModule({
      providers: [{ provide: DialogService, useValue: { show } }],
    });
    return { dialog: TestBed.inject(DeliveryGroupModeDialog), show };
  }

  it('resolves with the confirmed assessment mode', async () => {
    // arrange
    const { dialog, show } = arrange({ reason: 'positive', result: 'ai' });

    // act
    const mode = await dialog.choose();

    // assert
    expect(mode).toBe('ai');
    expect(show).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ clickOutsideToClose: false, pressEscapeToClose: true }),
    );
  });

  it('resolves without a mode when the choice is dismissed', async () => {
    // arrange
    const { dialog } = arrange({ reason: 'none', result: 'ai' });

    // act
    const mode = await dialog.choose();

    // assert
    expect(mode).toBeUndefined();
  });
});
