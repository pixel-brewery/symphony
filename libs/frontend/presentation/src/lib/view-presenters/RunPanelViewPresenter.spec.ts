// @vitest-environment jsdom

// #region Imports

import '@angular/compiler';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { Router } from '@angular/router';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { PresenterViewPresenter } from './PresenterViewPresenter';
import { RunPanelViewPresenter } from './RunPanelViewPresenter';

// #endregion

describe('RunPanelViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterEach(() => TestBed.resetTestingModule());
  afterAll(() => TestBed.resetTestEnvironment());

  it('opens the AI team settings of the active workspace, or of no workspace without one', () => {
    // arrange
    const { presenter, navigate, activeWorkspace } = setup();

    // act
    presenter.openAiTeamCommand.execute();
    activeWorkspace.set(undefined);
    presenter.openAiTeamCommand.execute();

    // assert
    expect(navigate).toHaveBeenNthCalledWith(1, ['/main/settings'], {
      queryParams: { workspace: 'ws-1', section: 'team' },
    });
    expect(navigate).toHaveBeenNthCalledWith(2, ['/main/settings'], {
      queryParams: { section: 'team' },
    });
  });
});

function setup() {
  const navigate = vi.fn(async () => true);
  const activeWorkspace = signal<{ readonly id: string } | undefined>({ id: 'ws-1' });
  TestBed.configureTestingModule({
    providers: [
      RunPanelViewPresenter,
      { provide: Router, useValue: { navigate } },
      { provide: PresenterViewPresenter, useValue: { activeWorkspace } },
    ],
  });
  return { presenter: TestBed.inject(RunPanelViewPresenter), navigate, activeWorkspace };
}
