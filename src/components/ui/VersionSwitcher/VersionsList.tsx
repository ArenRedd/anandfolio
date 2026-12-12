import { useRef, useState } from "react";
import { ArrowUpRight, Layers, X } from "lucide-react";
import {
   portfolios,
   useCurrentPortfolio,
   type PortfolioVersion,
} from "@data/portfolios";
import {
   dismissContinueHint,
   getLastVisitedPortfolioId,
   goTo,
   isContinueHintDismissed,
} from "@utils/versionNavigation";
import { openVersionsOverlay } from "@utils/versionUiState";
import PortfolioIcon from "./PortfolioIcon";

interface VersionsListProps {
   variant: "dropdown" | "sheet";
   onClose: () => void;
   headerTrailing?: React.ReactNode;
   titleId?: string;
}

const getInitialContinueTarget = (): PortfolioVersion | null => {
   if (isContinueHintDismissed()) return null;
   const lastId = getLastVisitedPortfolioId();
   if (!lastId) return null;
   return portfolios.find((p) => p.id === lastId) ?? null;
};

/**
 * Shared menu body rendered inside both the desktop dropdown panel and the
 * mobile bottom sheet. Generates every row directly from the portfolio registry.
 */
const VersionsList = ({
   variant,
   onClose,
   headerTrailing,
   titleId,
}: VersionsListProps) => {
   const current = useCurrentPortfolio();
   const [continueCandidate, setContinueCandidate] =
      useState<PortfolioVersion | null>(getInitialContinueTarget);
   const seeAllRef = useRef<HTMLButtonElement>(null);

   const showContinue =
      continueCandidate && (!current || continueCandidate.id !== current.id);

   const handleLinkClick = (
      event: React.MouseEvent<HTMLAnchorElement>,
      portfolio: PortfolioVersion,
   ) => {
      // Respect new-tab / modifier clicks so native <a> semantics stay intact.
      if (
         event.metaKey ||
         event.ctrlKey ||
         event.shiftKey ||
         event.altKey ||
         event.button !== 0
      ) {
         onClose();
         return;
      }
      event.preventDefault();
      goTo(portfolio);
   };

   const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (variant !== "dropdown") return;
      const items = Array.from(
         event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'),
      );
      if (items.length === 0) return;
      const active = document.activeElement as HTMLElement | null;
      const idx = active ? items.indexOf(active) : -1;

      if (event.key === "ArrowDown") {
         event.preventDefault();
         items[(idx + 1) % items.length]?.focus();
      } else if (event.key === "ArrowUp") {
         event.preventDefault();
         items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (event.key === "Home") {
         event.preventDefault();
         items[0]?.focus();
      } else if (event.key === "End") {
         event.preventDefault();
         items.at(-1)?.focus();
      }
   };

   return (
      <div
         role={variant === "dropdown" ? "menu" : undefined}
         aria-label={variant === "dropdown" ? "Switch version" : undefined}
         onKeyDown={handleMenuKeyDown}
      >
         <div className="versions-panel-head">
            <span id={titleId}>SWITCH VERSION</span>
            {headerTrailing}
         </div>

         {showContinue && (
            <div className="versions-continue">
               <a
                  href={continueCandidate.url}
                  className="versions-continue-link"
                  onClick={(e) => handleLinkClick(e, continueCandidate)}
               >
                  Continue in {continueCandidate.name}
               </a>
               <button
                  type="button"
                  className="versions-continue-dismiss"
                  aria-label="Dismiss continue hint"
                  onClick={() => {
                     dismissContinueHint();
                     setContinueCandidate(null);
                  }}
               >
                  <X size={12} aria-hidden="true" />
               </button>
            </div>
         )}

         <ul className="versions-list" role="none">
            {portfolios.map((portfolio) => {
               const isCurrent = current?.id === portfolio.id;
               return (
                  <li key={portfolio.id} role="none">
                     <a
                        href={portfolio.url}
                        role="menuitem"
                        aria-current={isCurrent ? "page" : undefined}
                        className={`versions-row${isCurrent ? " is-current" : ""}`}
                        onClick={(e) => handleLinkClick(e, portfolio)}
                     >
                        <span className="versions-icon-tile">
                           <PortfolioIcon name={portfolio.icon} size={14} />
                        </span>
                        <span className="versions-meta">
                           <span className="versions-name-line">
                              <span className="versions-name">
                                 {portfolio.name}
                              </span>
                              {isCurrent && (
                                 <span className="versions-here">
                                    <span
                                       className="versions-here-dot animate-glow-pulse"
                                       aria-hidden="true"
                                    />
                                    <span>here</span>
                                 </span>
                              )}
                           </span>
                           <span className="versions-desc">
                              {portfolio.desc}
                           </span>
                        </span>
                        <span className="versions-key" aria-hidden="true">
                           {portfolio.key}
                        </span>
                     </a>
                  </li>
               );
            })}
         </ul>

         {portfolios.length >= 4 && (
            <button
               ref={seeAllRef}
               type="button"
               role="menuitem"
               className="versions-see-all"
               onClick={() => {
                  onClose();
                  openVersionsOverlay(seeAllRef.current);
               }}
            >
               <span className="inline-flex items-center gap-2">
                  <Layers size={13} aria-hidden="true" />
                  <span>See all</span>
               </span>
               <ArrowUpRight size={13} aria-hidden="true" />
            </button>
         )}

         <div className="versions-footer">
            <span>Ctrl K, then &apos;switch&apos;</span>
            <span>keys 1-9</span>
         </div>
      </div>
   );
};

export default VersionsList;
