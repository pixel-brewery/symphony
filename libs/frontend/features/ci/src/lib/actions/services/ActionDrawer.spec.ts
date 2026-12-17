// @vitest-environment jsdom

// #region Imports

import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { DrawerService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { Subject } from 'rxjs';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ActionDrawer } from './ActionDrawer';

// #endregion

vi.mock('../views/drawers/ActionDrawerView', () => ({
  ActionDrawerView: class ActionDrawerView {},
}));

describe('ActionDrawer', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  beforeEach(() => TestBed.resetTestingModule());
  afterAll(() => TestBed.resetTestEnvironment());

  it('keeps one drawer open, draws attention to it and opens a new one once it closed', () => {
    // arrange
    const closed = new Subject<unknown>();
    const ref = { closed, requestAttention: vi.fn(async () => true) };
    let shown = false;
    const show = vi.fn(() => {
      shown = true;
      return ref;
    });
    TestBed.configureTestingModule({
      providers: [{ provide: DrawerService, useValue: { show, isShown: () => shown } }],
    });
    const drawer = TestBed.inject(ActionDrawer);

    // act
    drawer.open({ run: { id: 'ci:1' } as never });
    drawer.open({ run: { id: 'ci:1' } as never });
    shown = false;
    closed.next({});
    drawer.open({ run: { id: 'ci:1' } as never });

    // assert
    expect(ref.requestAttention).toHaveBeenCalledOnce();
    expect(show).toHaveBeenCalledTimes(2);
    expect(show).toHaveBeenCalledWith(expect.anything(), { data: { run: { id: 'ci:1' } } });
  });
});
