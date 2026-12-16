// @vitest-environment jsdom

// #region Imports

import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { Router } from '@angular/router';
import { ApplicationBootstrap } from '@symphony/frontend-core/bootstrap';
import { DESKTOP_CLIENT } from '@symphony/frontend-core/desktop';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ShellViewPresenter } from './ShellViewPresenter';

// #endregion

const navigation = {
  listener: undefined as ((path: string) => void) | undefined,
  unsubscribe: vi.fn(),
  navigateByUrl: vi.fn(),
};

const shellProviders = [
  {
    provide: DESKTOP_CLIENT,
    useValue: {
      onNavigate: (listener: (path: string) => void) => {
        navigation.listener = listener;
        return navigation.unsubscribe;
      },
    },
  },
  { provide: Router, useValue: { navigateByUrl: navigation.navigateByUrl } },
];

describe('ShellViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));

  afterAll(() => TestBed.resetTestEnvironment());

  afterEach(() => {
    TestBed.resetTestingModule();
    window.location.hash = '';
    vi.restoreAllMocks();
  });

  it('keeps the main shell hydrating until the complete store initialization resolves', async () => {
    // arrange
    window.location.hash = '#/main/home';
    let completeInitialization: (() => void) | undefined;
    const initialization = new Promise<void>((resolve) => {
      completeInitialization = resolve;
    });
    TestBed.configureTestingModule({
      providers: [
        ShellViewPresenter,
        ...shellProviders,
        { provide: ApplicationBootstrap, useValue: { initialize: vi.fn(() => initialization) } },
      ],
    });

    // act
    const presenter = TestBed.inject(ShellViewPresenter);

    // assert
    expect(presenter.isHydrating()).toBe(true);
    completeInitialization?.();
    await initialization;
    await Promise.resolve();
    expect(presenter.isHydrating()).toBe(false);
  });

  it('does not initialize the broad workspace store for the menu bar route', () => {
    // arrange
    window.location.hash = '#/menu-bar';
    const initialize = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        ShellViewPresenter,
        ...shellProviders,
        { provide: ApplicationBootstrap, useValue: { initialize } },
      ],
    });

    // act
    const presenter = TestBed.inject(ShellViewPresenter);

    // assert
    expect(presenter.isHydrating()).toBe(false);
    expect(initialize).not.toHaveBeenCalled();
  });

  it('follows the desktop shell navigation requests until the presenter is destroyed', () => {
    // arrange
    window.location.hash = '#/menu-bar';
    TestBed.configureTestingModule({
      providers: [
        ShellViewPresenter,
        ...shellProviders,
        { provide: ApplicationBootstrap, useValue: { initialize: vi.fn() } },
      ],
    });
    TestBed.inject(ShellViewPresenter);

    // act
    navigation.listener?.('/main/settings');
    TestBed.resetTestingModule();

    // assert
    expect(navigation.navigateByUrl).toHaveBeenCalledExactlyOnceWith('/main/settings');
    expect(navigation.unsubscribe).toHaveBeenCalledOnce();
  });
});
