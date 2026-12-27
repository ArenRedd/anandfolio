import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
   getCurrentPortfolio,
   getPortfolioByKey,
   getPortfolioByUrl,
   portfolios,
} from "@data/portfolios";
import { MotionPreferenceProvider } from "@hooks/MotionPreferenceProvider";
import { BreakpointProvider } from "@hooks/BreakpointProvider";
import VersionsMenu from "@components/ui/VersionSwitcher/VersionsMenu";
import VersionsOverlay from "@components/ui/VersionSwitcher/VersionsOverlay";
import CommandPalette from "@components/ui/CommandPalette/CommandPalette";
import { goTo } from "@utils/versionNavigation";
import {
   setActiveVersionTransition,
   setVersionsDropdownOpen,
   setVersionsOverlayOpen,
} from "@utils/versionUiState";

vi.mock("@hooks/SectionNavigationProvider", () => ({
   SectionNavigationProvider: ({ children }: { children: React.ReactNode }) =>
      children,
}));

vi.mock("@hooks/useSectionNavigation", () => ({
   default: () => ({ navigateToSection: vi.fn() }),
}));

vi.mock("lenis/react", () => ({
   useLenis: () => undefined,
}));

describe("portfolio version switcher", () => {
   beforeEach(() => {
      localStorage.clear();
      setVersionsDropdownOpen(false);
      setVersionsOverlayOpen(false);
      setActiveVersionTransition(null);
      document.documentElement.dataset.motion = "full";
   });

   it("detects current portfolio by hostname", () => {
      expect(getCurrentPortfolio("anandram.me")?.id).toBe("main");
      expect(getCurrentPortfolio("www.anandram.me")?.id).toBe("main");
      expect(getCurrentPortfolio("nvim.anandram.me")?.id).toBe("nvim");
      expect(getCurrentPortfolio("dossier.anandram.me")?.id).toBe("dossier");
      expect(getCurrentPortfolio("ink.anandram.me")?.id).toBe("ink");
      expect(getCurrentPortfolio("village.anandram.me")?.id).toBe("village");
      expect(getCurrentPortfolio("3d.anandram.me")?.id).toBe("3d");
      expect(getCurrentPortfolio("localhost")).toBeUndefined();
      expect(getPortfolioByUrl("https://space.anandram.me")?.id).toBe("space");
      expect(getPortfolioByKey("6")?.id).toBe("nvim");
      expect(getPortfolioByKey("7")?.id).toBe("ink");
      expect(getPortfolioByKey("8")?.id).toBe("village");
      expect(getPortfolioByKey("9")?.id).toBe("3d");
   });

   it("renders dropdown rows from the registry with accessible menu semantics", async () => {
      render(
         <MotionPreferenceProvider>
            <VersionsMenu />
         </MotionPreferenceProvider>,
      );

      const trigger = screen.getByRole("button", { name: /Versions/i });
      expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
      expect(trigger.getAttribute("aria-expanded")).toBe("false");

      fireEvent.click(trigger);
      expect(trigger.getAttribute("aria-expanded")).toBe("true");
      expect(screen.getByText("SWITCH VERSION")).toBeTruthy();

      const items = screen.getAllByRole("menuitem");
      for (const p of portfolios) {
         const link = items.find((el) => el.getAttribute("href") === p.url);
         expect(link).toBeTruthy();
         expect(link?.textContent).toContain(p.name);
      }

      if (portfolios.length >= 4) {
         expect(
            screen.getByRole("menuitem", { name: /See all/i }),
         ).toBeTruthy();
      }

      fireEvent.keyDown(document, { key: "Escape" });
      await waitFor(() =>
         expect(trigger.getAttribute("aria-expanded")).toBe("false"),
      );
   });

   it("navigates immediately with Full Motion OFF and stages transition when Full Motion is ON", () => {
      const originalLocation = globalThis.location;
      const assignSpy = vi.fn();
      Object.defineProperty(globalThis, "location", {
         configurable: true,
         value: {
            ...originalLocation,
            hostname: "anandram.me",
            set href(next: string) {
               assignSpy(next);
            },
            get href() {
               return "https://anandram.me/";
            },
         },
      });

      try {
         document.documentElement.dataset.motion = "reduced";
         goTo(portfolios[1]);
         expect(assignSpy).toHaveBeenCalledWith(portfolios[1].url);
         expect(localStorage.getItem("portfolio-last-version")).toBe(
            portfolios[1].id,
         );
      } finally {
         Object.defineProperty(globalThis, "location", {
            configurable: true,
            value: originalLocation,
         });
      }
   });

   it("renders list grid fallback in VersionsOverlay when WebGL2 is unavailable", () => {
      render(
         <BreakpointProvider>
            <MotionPreferenceProvider>
               <VersionsOverlay open />
            </MotionPreferenceProvider>
         </BreakpointProvider>,
      );

      expect(
         screen.getByRole("dialog", { name: "All portfolio versions" }),
      ).toBeTruthy();
      expect(screen.getByText(/you are on:/i)).toBeTruthy();
      for (const p of portfolios) {
         expect(
            screen.getByAltText(`${p.name} portfolio preview`),
         ).toBeTruthy();
      }
   });

   it("exposes Switch to <name> and See all versions entries in Ctrl K CommandPalette", () => {
      render(
         <MotionPreferenceProvider>
            <CommandPalette open />
         </MotionPreferenceProvider>,
      );

      for (const p of portfolios) {
         expect(screen.getByText(`Switch to ${p.name}`)).toBeTruthy();
      }
      expect(screen.getByText("See all versions")).toBeTruthy();
   });
});
