import React from 'react';
import {
  Coffee,
  Dumbbell,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  MoreHorizontal,
  Plane,
  ShoppingBag,
  ShoppingBasket,
  Smartphone,
  TrainFront,
  Utensils,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Utensils,
  ShoppingBasket,
  TrainFront,
  Home,
  ShoppingBag,
  Film,
  Zap,
  Coffee,
  HeartPulse,
  GraduationCap,
  Plane,
  Smartphone,
  Gift,
  Dumbbell,
  MoreHorizontal,
};

interface CategoryIconProps {
  icon: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

export function CategoryIcon({ icon, color, size = 'md' }: CategoryIconProps) {
  const IconComp = ICON_MAP[icon] ?? MoreHorizontal;

  const boxClass =
    size === 'sm'
      ? 'w-8 h-8 rounded-[10px]'
      : size === 'lg'
        ? 'w-11 h-11 rounded-[14px]'
        : 'w-10 h-10 rounded-[12px]';

  const iconClass =
    size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-5 h-5' : 'w-[18px] h-[18px]';

  return (
    <div
      className={`${boxClass} flex items-center justify-center shrink-0 transition-transform`}
      style={{
        backgroundColor: `${color}1A`,
        color,
      }}
    >
      <IconComp className={iconClass} />
    </div>
  );
}
