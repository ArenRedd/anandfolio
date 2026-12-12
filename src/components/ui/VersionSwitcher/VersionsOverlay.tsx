import {
   lazy,
   Suspense,
   useCallback,
   useEffect,
   useMemo,
   useState,
} from "react";
import { motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import {
   portfolios,
   useCurrentPortfolio,
   type PortfolioVersion,
} from "@data/portfolios";
import { BLUE, DURATION } from "@/constants/theme";
import ErrorBoundary from "@components/common/ErrorBoundary";
import useFocusTrap from "@hooks/useFocusTrap";
import useMediaQuery from "@hooks/useMediaQuery";
import useMotionPreference from "@hooks/useMotionPreference";
import useScrollLock from "@hooks/useScrollLock";
import { goTo } from "@utils/versionNavigation";
import {
   restoreVersionsOverlayFocus,
   setVersionsOverlayOpen,
} from "@utils/versionUiState";
import PortfolioIcon from "./PortfolioIcon";
import "./versions-switcher.css";

const InfiniteMenu = lazy(() => import("./InfiniteMenu"));

const detectWebGL2 = (): boolean => {
   if (globalThis.document === undefined) return false;
   try {
      const canvas = globalThis.document.createElement("canvas");
      return Boolean(canvas.getContext("webgl2"));
   } catch {
      return false;
   }
};

const makePlaceholderShot = (name: string) => {
   const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><rect width="800" height="450" fill="#10161a"/><rect x="24" y="24" width="752" height="402" rx="12" fill="none" stroke="#2563eb" stroke-width="2" stroke-opacity="0.4"/><text x="400" y="225" fill="#f4f6f7" font-family="monospace" font-size="32" text-anchor="middle" dominant-baseline="middle">${name.replace(/[<>&'"]/g, "")}</text></svg>`;
   return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

interface VersionsOverlayProps {
   open: boolean;
}

/**
 * Full-screen "See all" overlay displaying all portfolio versions on the
 * lazy-loaded WebGL 3D InfiniteMenu sphere, with an accessible grid fallback.
 */
const VersionsOverlay = ({ open }: VersionsOverlayProps) => {
   const current = useCurrentPortfolio();
   const { reducedMotion } = useMotionPreference();
   const osReduced = useMediaQuery("(prefers-reduced-motion: reduce)");
   const [hasWebgl2] = useState(detectWebGL2);
   const [manualListView, setManualListView] = useState<boolean | null>(null);
   const [failedShots, setFailedShots] = useState<Record<string, boolean>>({});
   const panelRef = useFocusTrap<HTMLDivElement>(open);

   useScrollLock(open);

   const close = useCallback(() => {
      setVersionsOverlayOpen(false);
      requestAnimationFrame(() => restoreVersionsOverlayFocus());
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

   const sphereItems = useMemo(
      () =>
         portfolios.map((p) => ({
            image: p.shot,
            title: p.name,
            description: p.desc,
            link: p.url,
         })),
      [],
   );

   if (!open) return null;

   const defaultToGrid = !hasWebgl2 || (reducedMotion && osReduced);
   const showListView = manualListView ?? defaultToGrid;
   const calmSphere = reducedMotion || osReduced;
   const currentLabel = current?.name ?? portfolios[0]?.name ?? "Main";

   const handleCardClick = (
      event: React.MouseEvent<HTMLAnchorElement>,
      portfolio: PortfolioVersion,
   ) => {
      if (
         event.metaKey ||
         event.ctrlKey ||
         event.shiftKey ||
         event.altKey ||
         event.button !== 0
      ) {
         return;
      }
      event.preventDefault();
      goTo(portfolio);
   };

   const gridFallback = (
      <div className="versions-grid-scroll" data-lenis-prevent>
         <div className="versions-grid">
            {portfolios.map((portfolio) => {
               const isCurrent = current?.id === portfolio.id;
               const imgSrc = failedShots[portfolio.id]
                  ? makePlaceholderShot(portfolio.name)
                  : portfolio.shot;

               return (
                  <a
                     key={portfolio.id}
                     href={portfolio.url}
                     aria-current={isCurrent ? "page" : undefined}
                     className={`versions-card${isCurrent ? " is-current" : ""}`}
                     onClick={(e) => handleCardClick(e, portfolio)}
                  >
                     <div className="versions-card-shot">
                        <img
                           src={imgSrc}
                           alt={`${portfolio.name} portfolio preview`}
                           loading="lazy"
                           onError={() => {
                              setFailedShots((prev) =>
                                 prev[portfolio.id]
                                    ? prev
                                    : { ...prev, [portfolio.id]: true },
                              );
                           }}
                        />
                     </div>
                     <div className="versions-card-body">
                        <div className="versions-card-head">
                           <span className="versions-card-title">
                              <PortfolioIcon name={portfolio.icon} size={15} />
                              <span>{portfolio.name}</span>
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
                           <ArrowUpRight
                              size={15}
                              aria-hidden="true"
                              style={{ color: "var(--color-text-muted)" }}
                           />
                        </div>
                        <p className="versions-card-desc">{portfolio.desc}</p>
                     </div>
                  </a>
               );
            })}
         </div>
      </div>
   );

   return (
      <motion.div
         ref={panelRef}
         role="dialog"
         aria-modal="true"
         aria-label="All portfolio versions"
         tabIndex={-1}
         className="versions-overlay"
         initial={reducedMotion ? false : { opacity: 0 }}
         animate={{ opacity: 1 }}
         transition={{ duration: DURATION.quick }}
      >
         <header className="versions-overlay-top">
            <div className="versions-overlay-meta">
               <span className="versions-overlay-pill">
                  <span>you are on:</span>
                  <strong>{currentLabel}</strong>
               </span>
            </div>

            <div className="versions-overlay-actions">
               {hasWebgl2 && (
                  <button
                     type="button"
                     className="versions-view-toggle"
                     onClick={() => setManualListView(!showListView)}
                  >
                     {showListView
                        ? "Switch to 3D sphere"
                        : "Switch to list view"}
                  </button>
               )}
               <button
                  type="button"
                  className="versions-overlay-close"
                  aria-label="Close versions overlay"
                  onClick={close}
               >
                  <X size={18} aria-hidden="true" />
               </button>
            </div>
         </header>

         <div className="versions-overlay-stage">
            {showListView ? (
               gridFallback
            ) : (
               <ErrorBoundary fallback={gridFallback}>
                  <Suspense
                     fallback={
                        <div className="versions-loading">Loading versions</div>
                     }
                  >
                     <InfiniteMenu
                        items={sphereItems}
                        theme="dark"
                        grayscale
                        autoplay={calmSphere ? 0 : 4}
                        intro={!calmSphere}
                        count={Math.max(24, portfolios.length * 8)}
                        accentColor={BLUE}
                        onItemClick={(item) => {
                           if (item.link) goTo(item.link);
                        }}
                     />
                  </Suspense>
               </ErrorBoundary>
            )}
         </div>
      </motion.div>
   );
};

export default VersionsOverlay;
