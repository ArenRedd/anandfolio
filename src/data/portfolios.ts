import { useSyncExternalStore } from "react";

export type PortfolioTransition = "fade" | "terminal";

export interface PortfolioVersion {
   id: string;
   name: string;
   desc: string;
   url: string;
   accent: string;
   icon: string;
   shot: string;
   key: string;
   transition?: PortfolioTransition;
}

/**
 * Single source of truth for all themed versions of Anandram Mohan's portfolio.
 * Adding a new version only requires appending one entry here and placing its
 * same-origin screenshot under public/portfolio-shots/.
 * Keep synced with nvim-portfolio/site/portfolios.js.
 */
export const portfolios: PortfolioVersion[] = [
   {
      id: "main",
      name: "Main",
      desc: "Clean, polished",
      url: "https://anandram.me",
      accent: "#3b82f6",
      icon: "sparkles",
      shot: "/portfolio-shots/main.png",
      key: "1",
   },
   {
      id: "space",
      name: "Space",
      desc: "Immersive 3D tunnel",
      url: "https://space.anandram.me",
      accent: "#ff5a14",
      icon: "orbit",
      shot: "/portfolio-shots/space.png",
      key: "2",
   },
   {
      id: "craft",
      name: "Craft",
      desc: "Light, editorial",
      url: "https://craft.anandram.me",
      accent: "#ff5a14",
      icon: "id-card",
      shot: "/portfolio-shots/craft.png",
      key: "3",
   },
   {
      id: "studio",
      name: "Studio",
      desc: "Cinematic portrait",
      url: "https://studio.anandram.me",
      accent: "#d9480f",
      icon: "clapperboard",
      shot: "/portfolio-shots/studio.png",
      key: "4",
   },
   {
      id: "dossier",
      name: "Dossier",
      desc: "Agent-file HUD",
      url: "https://dossier.anandram.me",
      accent: "#2fa4b5",
      icon: "shield",
      shot: "/portfolio-shots/dossier.png",
      key: "5",
   },
   {
      id: "nvim",
      name: "Neovim",
      desc: "Terminal editor",
      url: "https://nvim.anandram.me",
      accent: "#d9b36c",
      icon: "terminal",
      shot: "/portfolio-shots/nvim.png",
      key: "6",
      transition: "terminal",
   },
   {
      id: "ink",
      name: "Ink",
      desc: "Fountain-pen script",
      url: "https://ink.anandram.me",
      accent: "#2343c4",
      icon: "feather",
      shot: "/portfolio-shots/ink.png",
      key: "7",
   },
   {
      id: "village",
      name: "Village",
      desc: "3D cloud village",
      url: "https://village.anandram.me",
      accent: "#4f6b2e",
      icon: "trees",
      shot: "/portfolio-shots/village.png",
      key: "8",
   },
   {
      id: "3d",
      name: "3D",
      desc: "3D bust & timeline",
      url: "https://3d.anandram.me",
      accent: "#6f906f",
      icon: "box",
      shot: "/portfolio-shots/3d.png",
      key: "9",
   },
];

const normalizeHost = (host: string): string =>
   host
      .trim()
      .toLowerCase()
      .replace(/^www\./, "");

/** Extract the normalized hostname from a portfolio URL. */
export const getPortfolioHostname = (url: string): string => {
   try {
      return normalizeHost(new URL(url).hostname);
   } catch {
      return "";
   }
};

/**
 * Resolve the active portfolio by comparing window.location.hostname
 * against each registry entry's URL. Returns undefined on the server or on
 * non-matching hosts (such as localhost).
 */
export const getCurrentPortfolio = (
   hostname?: string,
): PortfolioVersion | undefined => {
   const target =
      hostname ??
      (globalThis.window === undefined
         ? ""
         : globalThis.window.location.hostname);
   const normalized = normalizeHost(target);
   if (!normalized) return undefined;
   return portfolios.find(
      (entry) => getPortfolioHostname(entry.url) === normalized,
   );
};

/** Look up a registry entry by its URL. */
export const getPortfolioByUrl = (
   url: string,
): PortfolioVersion | undefined => {
   const host = getPortfolioHostname(url);
   return portfolios.find(
      (entry) =>
         entry.url === url ||
         (host && getPortfolioHostname(entry.url) === host),
   );
};

/** Look up a registry entry by its numeric shortcut key ("1"-"9"). */
export const getPortfolioByKey = (key: string): PortfolioVersion | undefined =>
   portfolios.find((entry) => entry.key === key);

const noopSubscribe = () => () => {};
const getServerSnapshot = (): PortfolioVersion | undefined => undefined;

/**
 * Hydration-safe hook that resolves the active portfolio after mount on the
 * client while returning undefined during server rendering.
 */
export const useCurrentPortfolio = (): PortfolioVersion | undefined =>
   useSyncExternalStore(
      noopSubscribe,
      () => getCurrentPortfolio(),
      getServerSnapshot,
   );
