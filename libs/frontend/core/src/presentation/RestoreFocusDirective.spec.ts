// @vitest-environment jsdom

// #region Imports

import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { RestoreFocusDirective } from './RestoreFocusDirective';

// #endregion

@Component({
  imports: [RestoreFocusDirective],
  template: '<div symphonyRestoreFocus></div>',
})
class HostComponent {}

function render() {
  const fixture = TestBed.createComponent(HostComponent);
  fixture.detectChanges();
  return fixture;
}

function button(): HTMLButtonElement {
  const element = document.createElement('button');
  document.body.append(element);
  return element;
}

describe('RestoreFocusDirective', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.replaceChildren();
  });

  it('returns focus to the element that had it when the host was created', () => {
    // arrange
    const card = button();
    const elsewhere = button();
    card.focus();
    const fixture = render();
    elsewhere.focus();
    // act
    fixture.destroy();
    // assert
    expect(document.activeElement).toBe(card);
  });

  it('does not return focus to an opener that opens a dialog', () => {
    // arrange
    const launcher = button();
    launcher.setAttribute('aria-haspopup', 'dialog');
    const card = button();
    launcher.focus();
    const fixture = render();
    card.focus();
    // act
    fixture.destroy();
    // assert
    expect(document.activeElement).toBe(card);
  });

  it('does not return focus to an opener that has left the document', () => {
    // arrange
    const opener = button();
    const elsewhere = button();
    opener.focus();
    const fixture = render();
    elsewhere.focus();
    opener.remove();
    const focus = vi.spyOn(opener, 'focus');
    // act
    fixture.destroy();
    // assert
    expect(focus).not.toHaveBeenCalled();
  });
});
