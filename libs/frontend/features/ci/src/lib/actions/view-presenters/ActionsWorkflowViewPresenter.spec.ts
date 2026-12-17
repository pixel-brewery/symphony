// @vitest-environment jsdom

// #region Imports

import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ActionsViewPresenter } from './ActionsViewPresenter';
import { ActionsWorkflowViewPresenter } from './ActionsWorkflowViewPresenter';

// #endregion

describe('ActionsWorkflowViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterEach(() => TestBed.resetTestingModule());
  afterAll(() => TestBed.resetTestEnvironment());

  it('expands one failed run diagnosis at a time and collapses it again', () => {
    // arrange
    TestBed.configureTestingModule({
      providers: [ActionsWorkflowViewPresenter, { provide: ActionsViewPresenter, useValue: {} }],
    });
    const presenter = TestBed.inject(ActionsWorkflowViewPresenter);

    // act
    presenter.toggleDiagnosisCommand.execute('run-1');
    const first = presenter.expandedDiagnosisId();
    presenter.expandDiagnosisCommand.execute('run-2');
    const second = presenter.expandedDiagnosisId();
    presenter.toggleDiagnosisCommand.execute('run-2');

    // assert
    expect(first).toBe('run-1');
    expect(second).toBe('run-2');
    expect(presenter.expandedDiagnosisId()).toBeUndefined();
  });
});
