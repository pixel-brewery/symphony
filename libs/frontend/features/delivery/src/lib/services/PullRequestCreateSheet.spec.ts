// @vitest-environment jsdom

// #region Imports

import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { DialogService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { Subject } from 'rxjs';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { PullRequestCreateSheet } from './PullRequestCreateSheet';

// #endregion

vi.mock('../views/drawers/PullRequestCreateDrawerView', () => ({
  PullRequestCreateDrawerView: class PullRequestCreateDrawerView {},
}));

describe('PullRequestCreateSheet', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  beforeEach(() => TestBed.resetTestingModule());
  afterAll(() => TestBed.resetTestEnvironment());

  it('keeps one sheet open, draws attention to it and opens a new one once it closed', () => {
    // arrange
    const closed = new Subject<unknown>();
    const ref = {
      closed,
      requestAttention: vi.fn(async () => true),
      element: document.createElement('div'),
    };
    let shown = false;
    const show = vi.fn(() => {
      shown = true;
      return ref;
    });
    TestBed.configureTestingModule({
      providers: [{ provide: DialogService, useValue: { show, isShown: () => shown } }],
    });
    const sheet = TestBed.inject(PullRequestCreateSheet);

    // act
    sheet.open();
    sheet.open();
    shown = false;
    closed.next({});
    sheet.open();

    // assert
    expect(ref.requestAttention).toHaveBeenCalledOnce();
    expect(show).toHaveBeenCalledTimes(2);
    expect(show).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ clickOutsideToClose: false, pressEscapeToClose: true }),
    );
  });

  it('caps the dialog surface itself at the sheet height so its footer stays in the window', () => {
    // arrange
    const element = document.createElement('div');
    const show = vi.fn(() => ({ closed: new Subject<unknown>(), element }));
    TestBed.configureTestingModule({
      providers: [{ provide: DialogService, useValue: { show, isShown: () => false } }],
    });
    const sheet = TestBed.inject(PullRequestCreateSheet);

    // act
    sheet.open();

    // assert
    expect(show).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ maxSize: { width: '100vw', height: '86dvh' } }),
    );
    expect(element.style.getPropertyValue('--dialog-max-height')).toBe('86dvh');
  });
});
