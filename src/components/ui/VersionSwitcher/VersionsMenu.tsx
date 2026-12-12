import { useCallback, useEffect, useId, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Layers } from "lucide-react";
import { EASING } from "@/constants/theme";
import useMotionPreference from "@hooks/useMotionPreference";
import {
   setVersionsDropdownOpen,
   toggleVersionsDropdown,
   useVersionsDropdownOpen,
} from "@utils/versionUiState";
import VersionsList from "./VersionsList";
import "./versions-switcher.css";

const PANEL_TRANSITION = { duration: 0.16, ease: EASING.brisk };
const PANEL_HIDDEN = { opacity: 0, y: -6, scale: 0.97 };
const PANEL_SHOWN = { opacity: 1, y: 0, scale: 1 };

/**
 * Top-nav "Versions" dropdown placed between "How it's built" and "Ctrl K".
 * Matches their outlined monospace chrome without extra glow or shadows.
 */
const VersionsMenu = () => {
   const open = useVersionsDropdownOpen();
   const { reducedMotion } = useMotionPreference();
   const wrapRef = useRef<HTMLDivElement>(null);
   const triggerRef = useRef<HTMLButtonElement>(null);
   const panelId = useId();
   const shouldFocusFirstRef = useRef(false);

   const close = useCallback((returnFocus = false) => {
      setVersionsDropdownOpen(false);
      if (returnFocus) triggerRef.current?.focus();
   }, []);

   useEffect(() => {
      if (!open) return;

      if (shouldFocusFirstRef.current) {
         shouldFocusFirstRef.current = false;
         requestAnimationFrame(() => {
            const first =
               wrapRef.current?.querySelector<HTMLElement>(
                  '[role="menuitem"][aria-current="page"]',
               ) ??
               wrapRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
            first?.focus();
         });
      }

      const onPointerDown = (event: PointerEvent) => {
         if (!wrapRef.current?.contains(event.target as Node)) {
            close(false);
         }
      };
      const onKeyDown = (event: KeyboardEvent) => {
         if (event.key !== "Escape" || event.defaultPrevented) return;
         event.preventDefault();
         close(true);
      };

      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      return () => {
         document.removeEventListener("pointerdown", onPointerDown);
         document.removeEventListener("keydown", onKeyDown);
      };
   }, [open, close]);

   const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (
         event.key === "ArrowDown" ||
         event.key === "Enter" ||
         event.key === " "
      ) {
         if (!open) {
            event.preventDefault();
            shouldFocusFirstRef.current = true;
            setVersionsDropdownOpen(true);
         } else if (event.key === "ArrowDown") {
            event.preventDefault();
            wrapRef.current
               ?.querySelector<HTMLElement>('[role="menuitem"]')
               ?.focus();
         }
      }
   };

   return (
      <div ref={wrapRef} className="versions-wrap">
         <button
            ref={triggerRef}
            type="button"
            data-versions-trigger
            onClick={toggleVersionsDropdown}
            onKeyDown={onTriggerKeyDown}
            className="palette-trigger versions-trigger"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
         >
            <Layers size={14} aria-hidden="true" />
            <span>Versions</span>
            <ChevronDown
               size={13}
               className="versions-chevron"
               aria-hidden="true"
            />
         </button>

         <AnimatePresence>
            {open && (
               <motion.div
                  id={panelId}
                  className="versions-panel"
                  initial={reducedMotion ? false : PANEL_HIDDEN}
                  animate={PANEL_SHOWN}
                  exit={reducedMotion ? undefined : PANEL_HIDDEN}
                  transition={PANEL_TRANSITION}
               >
                  <VersionsList
                     variant="dropdown"
                     onClose={() => close(false)}
                  />
               </motion.div>
            )}
         </AnimatePresence>
      </div>
   );
};

export default VersionsMenu;
