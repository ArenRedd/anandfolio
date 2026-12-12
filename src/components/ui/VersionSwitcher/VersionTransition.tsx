import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { getPortfolioHostname } from "@data/portfolios";
import { navigateNow } from "@utils/versionNavigation";
import {
   setActiveVersionTransition,
   useActiveVersionTransition,
} from "@utils/versionUiState";
import "./versions-switcher.css";

const FADE_DURATION_MS = 380;
const TERMINAL_CHAR_MS = 18;
const TERMINAL_HOLD_MS = 220;
const MAX_TRANSITION_MS = 600;

/**
 * Full-screen transition shown only when Full Motion is active. Supports default
 * fade/wipe and terminal `:e <host>` animation, skippable via click or any key.
 */
const VersionTransition = () => {
   const target = useActiveVersionTransition();
   const [typedCount, setTypedCount] = useState(0);

   const isTerminal = target?.transition === "terminal";
   const host = target ? getPortfolioHostname(target.url) || target.url : "";
   const command = `:e ${host}`;

   useEffect(() => {
      if (!target) return;

      let cancelled = false;
      const skip = () => {
         if (cancelled) return;
         cancelled = true;
         navigateNow(target.url);
      };

      const totalDelay = isTerminal
         ? Math.min(
              MAX_TRANSITION_MS,
              command.length * TERMINAL_CHAR_MS + TERMINAL_HOLD_MS,
           )
         : FADE_DURATION_MS;

      const navTimer = globalThis.setTimeout(skip, totalDelay);
      let charTimer: ReturnType<typeof setInterval> | undefined;

      if (isTerminal) {
         let step = 0;
         charTimer = globalThis.setInterval(() => {
            step += 1;
            if (!cancelled) setTypedCount(Math.min(command.length, step));
            if (step >= command.length && charTimer) {
               globalThis.clearInterval(charTimer);
            }
         }, TERMINAL_CHAR_MS);
      }

      const onKey = (event: KeyboardEvent) => {
         event.preventDefault();
         skip();
      };
      globalThis.addEventListener("keydown", onKey, { once: true });

      return () => {
         cancelled = true;
         globalThis.clearTimeout(navTimer);
         if (charTimer) globalThis.clearInterval(charTimer);
         globalThis.removeEventListener("keydown", onKey);
         setActiveVersionTransition(null);
      };
   }, [target, isTerminal, command]);

   if (!target) return null;

   return (
      <motion.div
         role="status"
         aria-live="polite"
         className="versions-transition"
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         transition={{ duration: 0.22 }}
         onClick={() => navigateNow(target.url)}
      >
         {isTerminal ? (
            <div className="versions-transition-terminal">
               <div className="versions-transition-prompt">
                  <span>{command.slice(0, typedCount || 1)}</span>
                  <span className="versions-cursor" aria-hidden="true" />
               </div>
               <p className="versions-transition-skip">
                  click or press any key to skip
               </p>
            </div>
         ) : (
            <div className="versions-transition-fade">
               <span>Opening {target.name}…</span>
               <span className="versions-transition-skip">
                  click or press any key to skip
               </span>
            </div>
         )}
      </motion.div>
   );
};

export default VersionTransition;
