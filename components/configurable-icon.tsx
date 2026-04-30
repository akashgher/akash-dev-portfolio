import {
  Activity,
  Atom,
  BookOpen,
  Boxes,
  Code2,
  Compass,
  FlaskConical,
  Gamepad2,
  Home,
  LayoutGrid,
  Library,
  Orbit,
  Palette,
  PenLine,
  PenTool,
  Rocket,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Telescope,
  UserRound,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  Activity,
  Atom,
  BookOpen,
  Boxes,
  Code2,
  Compass,
  FlaskConical,
  Gamepad2,
  Home,
  LayoutGrid,
  Library,
  Orbit,
  Palette,
  PenLine,
  PenTool,
  Rocket,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Telescope,
  UserRound,
  Waves,
};

export const availableIconNames = Object.keys(iconMap).sort();

export function ConfigurableIcon({
  name,
  size = 16,
  className = "",
}: {
  name?: string;
  size?: number;
  className?: string;
}) {
  if (!name) return null;
  const Icon = iconMap[name] || Sparkles;
  return <Icon size={size} className={cn("shrink-0", className)} aria-hidden="true" />;
}
