import { lazy, Suspense, useEffect, useState } from "react";
import { getPortfolioByKey } from "@data/portfolios";
import ErrorBoundary from "@components/common/ErrorBoundary";
import useBreakpoint from "@hooks/useBreakpoint";
import { goTo } from "@utils/versionNavigation";
import {
   getVersionsDropdownOpen,
   getVersionsOverlayOpen,
   useVersionsOverlayOpen,
} from "@utils/versionUiState";
import VersionsBottomSheet from "./VersionsBottomSheet";
import VersionTransition from "./VersionTransition";

const VersionsOverlay = lazy(() => import("./VersionsOverlay"));
const OMIT_OVERLAY = <></>;

const isTypingElement = (node: EventTarget | null): boolean => {
   const el = node as HTMLElement | null;
   if (!el) return false;
   return Boolean(
      el.matches?.("input, textarea, select") ||
      el.isContentEditable ||
      el.closest?.('[contenteditable="true"]'),
   );
};

/**
 * Always-mounted host for the version switcher layers:
 * - Global 1-9 shortcut keys (only when no input is focused or when menu is open)
 * - Mobile bottom sheet (when nav collapses into the hamburger drawer)
 * - Lazy-loaded WebGL/Grid "See all" overlay
 * - Full-motion navigation transition
 */
const VersionsHost = () => {
   const overlayOpen = useVersionsOverlayOpen();
   const { isTablet } = useBreakpoint();
   const [overlayLoaded, setOverlayLoaded] = useState(false);

   if (overlayOpen && !overlayLoaded) setOverlayLoaded(true);

   useEffect(() => {
      const onKeyDown = (event: KeyboardEvent) => {
         if (event.defaultPrevented) return;
         if (event.ctrlKey || event.metaKey || event.altKey) return;
         if (event.key < "1" || event.key > "9") return;

         const menuOpen = getVersionsDropdownOpen() || getVersionsOverlayOpen();
         if (!menuOpen && isTypingElement(document.activeElement)) return;
         if (isTypingElement(document.activeElement)) return;

         const match = getPortfolioByKey(event.key);
         if (!match) return;
         event.preventDefault();
         goTo(match);
      };

      globalThis.addEventListener("keydown", onKeyDown);
      return () => globalThis.removeEventListener("keydown", onKeyDown);
   }, []);

   return (
      <>
         <VersionsBottomSheet enabled={isTablet} />
         {overlayLoaded && (
            <ErrorBoundary fallback={OMIT_OVERLAY}>
               <Suspense fallback={null}>
                  <VersionsOverlay open={overlayOpen} />
               </Suspense>
            </ErrorBoundary>
         )}
         <VersionTransition />
      </>
   );
};

export default VersionsHost;
