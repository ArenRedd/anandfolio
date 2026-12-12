import { createStore } from "./createStore";
import type { PortfolioVersion } from "@data/portfolios";

/* Shared stores for the portfolio version switcher (dropdown/sheet,
   full-screen WebGL overlay, active navigation transition, and global
   shortcut listener). Mirrors paletteState.ts and annotationsState.ts. */

const dropdownOpen = createStore(false);
const overlayOpen = createStore(false);
const activeTransition = createStore<PortfolioVersion | null>(null);

let overlayOpener: HTMLElement | null = null;

export const useVersionsDropdownOpen = dropdownOpen.useValue;
export const setVersionsDropdownOpen = (next: boolean) =>
   dropdownOpen.set(next);
export const getVersionsDropdownOpen = dropdownOpen.get;
export const toggleVersionsDropdown = () =>
   dropdownOpen.set(!dropdownOpen.get());

export const useVersionsOverlayOpen = overlayOpen.useValue;
export const getVersionsOverlayOpen = overlayOpen.get;

export const openVersionsOverlay = (opener?: HTMLElement | null) => {
   overlayOpener =
      opener ??
      (globalThis.document?.activeElement as HTMLElement | null) ??
      null;
   dropdownOpen.set(false);
   overlayOpen.set(true);
};

export const setVersionsOverlayOpen = (next: boolean) => {
   overlayOpen.set(next);
};

export const restoreVersionsOverlayFocus = () => {
   if (overlayOpener?.isConnected) {
      overlayOpener.focus();
      overlayOpener = null;
      return;
   }
   overlayOpener = null;
   const trigger = globalThis.document?.querySelector<HTMLElement>(
      "[data-versions-trigger]",
   );
   trigger?.focus();
};

export const useActiveVersionTransition = activeTransition.useValue;
export const setActiveVersionTransition = (next: PortfolioVersion | null) =>
   activeTransition.set(next);
export const getActiveVersionTransition = activeTransition.get;
