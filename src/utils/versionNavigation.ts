import {
   getPortfolioByUrl,
   portfolios,
   type PortfolioVersion,
} from "@data/portfolios";
import { setPaletteOpen } from "./paletteState";
import {
   setActiveVersionTransition,
   setVersionsDropdownOpen,
   setVersionsOverlayOpen,
} from "./versionUiState";

const LAST_VERSION_KEY = "portfolio-last-version";
const HINT_DISMISSED_KEY = "portfolio-version-hint-dismissed";
const MOTION_PREF_KEY = "portfolio-motion-preference";

/** Read whether the user prefers reduced motion via the app toggle or OS. */
export const shouldSkipTransition = (): boolean => {
   if (globalThis.window === undefined) return true;
   try {
      const appMotion =
         globalThis.document?.documentElement.dataset.motion ??
         globalThis.localStorage.getItem(MOTION_PREF_KEY);
      if (appMotion === "reduced") return true;
   } catch {
      // Ignore storage access failures.
   }
   return (
      globalThis.window.matchMedia?.("(prefers-reduced-motion: reduce)")
         .matches ?? false
   );
};

/** Read last visited portfolio id safely from localStorage. */
export const getLastVisitedPortfolioId = (): string | null => {
   if (globalThis.window === undefined) return null;
   try {
      const id = globalThis.localStorage.getItem(LAST_VERSION_KEY);
      return id && portfolios.some((p) => p.id === id) ? id : null;
   } catch {
      return null;
   }
};

export const saveLastVisitedPortfolioId = (id: string) => {
   if (globalThis.window === undefined) return;
   try {
      globalThis.localStorage.setItem(LAST_VERSION_KEY, id);
      globalThis.localStorage.removeItem(HINT_DISMISSED_KEY);
   } catch {
      // Ignore storage errors (private browsing, quota).
   }
};

export const isContinueHintDismissed = (): boolean => {
   if (globalThis.window === undefined) return false;
   try {
      return globalThis.localStorage.getItem(HINT_DISMISSED_KEY) === "1";
   } catch {
      return false;
   }
};

export const dismissContinueHint = () => {
   if (globalThis.window === undefined) return;
   try {
      globalThis.localStorage.setItem(HINT_DISMISSED_KEY, "1");
   } catch {
      // Ignore storage errors.
   }
};

export const navigateNow = (url: string) => {
   if (globalThis.window === undefined) return;
   globalThis.window.location.href = url;
};

/**
 * Unified navigation helper used by the dropdown, mobile bottom sheet,
 * WebGL/grid overlay, Ctrl+K palette, and number key shortcuts.
 */
export const goTo = (target: PortfolioVersion | string) => {
   const portfolio: PortfolioVersion =
      typeof target === "string"
         ? (getPortfolioByUrl(target) ?? {
              id: target,
              name: target,
              desc: "",
              url: target,
              accent: "#3b82f6",
              icon: "globe",
              shot: "",
              key: "",
           })
         : target;

   saveLastVisitedPortfolioId(portfolio.id);
   setVersionsDropdownOpen(false);
   setVersionsOverlayOpen(false);
   setPaletteOpen(false);

   if (shouldSkipTransition()) {
      navigateNow(portfolio.url);
      return;
   }

   setActiveVersionTransition(portfolio);
};
