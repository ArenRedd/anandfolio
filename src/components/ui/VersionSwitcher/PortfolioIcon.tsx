import {
   Box,
   Clapperboard,
   Feather,
   Globe,
   IdCard,
   Orbit,
   Shield,
   Sparkles,
   Terminal,
   Trees,
   type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
   sparkles: Sparkles,
   terminal: Terminal,
   orbit: Orbit,
   "id-card": IdCard,
   clapperboard: Clapperboard,
   shield: Shield,
   feather: Feather,
   trees: Trees,
   box: Box,
};

interface PortfolioIconProps {
   name: string;
   size?: number;
}

/** Resolve a portfolio registry icon string to a Lucide glyph, falling back to Globe. */
const PortfolioIcon = ({ name, size = 14 }: PortfolioIconProps) => {
   const Icon = ICON_MAP[name] ?? Globe;
   return <Icon size={size} aria-hidden="true" />;
};

export default PortfolioIcon;
