// @vitest-environment jsdom

// #region Imports

import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { DrawerService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { Subject } from 'rxjs';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProcessDrawer } from './ProcessDrawer';

// #endregion

vi.mock('@symphony/frontend-feature-workflow', () => ({
  ProcessDrawerView: class ProcessDrawerView {},
}));

describe('ProcessDrawer', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  beforeEach(() => TestBed.resetTestingModule());
  afterAll(() => TestBed.resetTestEnvironment());

  it('keeps one drawer open, draws attention to it and opens a new one once it closed', async () => {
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
    const drawer = TestBed.inject(ProcessDrawer);

    // act
    await drawer.open('work-item-1');
    await drawer.open('work-item-1');
    shown = false;
    closed.next({});
    await drawer.open('work-item-1');

    // assert
    expect(ref.requestAttention).toHaveBeenCalledOnce();
    expect(show).toHaveBeenCalledTimes(2);
    expect(show).toHaveBeenCalledWith(expect.anything(), { data: { workItemId: 'work-item-1' } });
  });

  it('opens a single drawer when it is requested again while the view still loads', async () => {
    // arrange
    const show = vi.fn(() => ({ closed: new Subject<unknown>(), requestAttention: vi.fn() }));
    TestBed.configureTestingModule({
      providers: [{ provide: DrawerService, useValue: { show, isShown: () => true } }],
    });
    const drawer = TestBed.inject(ProcessDrawer);

    // act
    await Promise.all([drawer.open('work-item-1'), drawer.open('work-item-1')]);

    // assert
    expect(show).toHaveBeenCalledOnce();
  });
});
