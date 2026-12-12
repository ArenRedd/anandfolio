import { useCallback, useEffect, useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { DURATION, EASING } from "@/constants/theme";
import useFocusTrap from "@hooks/useFocusTrap";
import useMotionPreference from "@hooks/useMotionPreference";
import useScrollLock from "@hooks/useScrollLock";
import {
   setVersionsDropdownOpen,
   useVersionsDropdownOpen,
} from "@utils/versionUiState";
import VersionsList from "./VersionsList";
import "./versions-switcher.css";

interface VersionsBottomSheetProps {
   enabled: boolean;
}

const SHEET_TRANSITION = { duration: DURATION.quick, ease: EASING.cinematic };

/** Mobile bottom sheet variant of the Versions menu (under 768px / hamburger). */
const VersionsBottomSheet = ({ enabled }: VersionsBottomSheetProps) => {
   const open = useVersionsDropdownOpen() && enabled;
   const { reducedMotion } = useMotionPreference();
   const sheetRef = useFocusTrap<HTMLDivElement>(open);
   const titleId = useId();

   useScrollLock(open);

   const close = useCallback(() => {
      setVersionsDropdownOpen(false);
   }, []);

   useEffect(() => {
      if (!open) return;
      const onKeyDown = (event: KeyboardEvent) => {
         if (event.key !== "Escape" || event.defaultPrevented) return;
         event.preventDefault();
         close();
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
   }, [open, close]);

   return (
      <AnimatePresence>
         {open && (
            <motion.div
               className="versions-sheet-backdrop"
               initial={reducedMotion ? false : { opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={reducedMotion ? undefined : { opacity: 0 }}
               transition={{ duration: DURATION.quick }}
               onClick={(event) => {
                  if (event.target === event.currentTarget) close();
               }}
            >
               <motion.div
                  ref={sheetRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={titleId}
                  tabIndex={-1}
                  data-lenis-prevent
                  className="versions-sheet"
                  initial={reducedMotion ? false : { y: "100%" }}
                  animate={{ y: 0 }}
                  exit={reducedMotion ? undefined : { y: "100%" }}
                  transition={SHEET_TRANSITION}
               >
                  <VersionsList
                     variant="sheet"
                     titleId={titleId}
                     onClose={close}
                     headerTrailing={
                        <button
                           type="button"
                           className="versions-sheet-close"
                           aria-label="Close versions menu"
                           onClick={close}
                        >
                           <X size={16} aria-hidden="true" />
                        </button>
                     }
                  />
               </motion.div>
            </motion.div>
         )}
      </AnimatePresence>
   );
};

export default VersionsBottomSheet;
