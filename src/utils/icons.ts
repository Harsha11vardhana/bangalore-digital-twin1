import {
  Building2,
  Route,
  TrainFront,
  Car,
  CloudRain,
  Trees,
  HardHat,
  Cross,
  GraduationCap,
  Droplets,
  Wind,
  Users,
  Zap,
  Waves,
  Sparkles,
  Siren,
  type LucideIcon,
} from 'lucide-react';

export const ICON_MAP: Record<string, LucideIcon> = {
  Building2,
  Route,
  TrainFront,
  Car,
  CloudRain,
  Trees,
  HardHat,
  Cross,
  GraduationCap,
  Droplets,
  Wind,
  Users,
  Zap,
  Waves,
  Sparkles,
  Siren,
};

export function resolveIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Sparkles;
}
