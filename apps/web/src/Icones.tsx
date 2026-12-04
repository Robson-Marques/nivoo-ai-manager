import type { ComponentType } from 'react';
import { AnimateIcon } from '@animate-ui/react/icons';
import { Archive } from './components/animate-ui/icons/archive';
import { ArrowLeft } from './components/animate-ui/icons/arrow-left';
import { ArrowRight } from './components/animate-ui/icons/arrow-right';
import { ArrowUp } from './components/animate-ui/icons/arrow-up';
import { Check } from './components/animate-ui/icons/check';
import { ChevronLeft } from './components/animate-ui/icons/chevron-left';
import { ChevronDown } from './components/animate-ui/icons/chevron-down';
import { ChevronUp } from './components/animate-ui/icons/chevron-up';
import { CircleAlert } from './components/animate-ui/icons/circle-alert';
import { Clapperboard } from './components/animate-ui/icons/clapperboard';
import { Clock } from './components/animate-ui/icons/clock';
import { Copy } from './components/animate-ui/icons/copy';
import { Ellipsis } from './components/animate-ui/icons/ellipsis';
import { KeyRound } from './components/animate-ui/icons/key-round';
import { Link2 } from './components/animate-ui/icons/link-2';
import { Menu } from './components/animate-ui/icons/menu';
import { Mic } from './components/animate-ui/icons/mic';
import { Pencil } from './components/animate-ui/icons/pencil';
import { PlugZap } from './components/animate-ui/icons/plug-zap';
import { Plus } from './components/animate-ui/icons/plus';
import { Power } from './components/animate-ui/icons/power';
import { RefreshCw } from './components/animate-ui/icons/refresh-cw';
import { ShieldCheck } from './components/animate-ui/icons/shield-check';
import { Scissors } from './components/animate-ui/icons/scissors';
import { Signal } from './components/animate-ui/icons/signal';
import { Star } from './components/animate-ui/icons/star';
import { Trash } from './components/animate-ui/icons/trash';
import { X } from './components/animate-ui/icons/x';

type GlyphProps = {
  size?: number;
  className?: string;
  animate?: boolean;
  animateOnHover?: boolean;
  animateOnTap?: boolean;
  'aria-hidden'?: boolean;
};

type Glyph = ComponentType<GlyphProps>;

export const ANIMATE_UI_ICONS = {
  archive: Archive,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  check: Check,
  'chevron-left': ChevronLeft,
  'chevron-down': ChevronDown,
  'chevron-up': ChevronUp,
  'circle-alert': CircleAlert,
  clapperboard: Clapperboard,
  clock: Clock,
  copy: Copy,
  ellipsis: Ellipsis,
  'key-round': KeyRound,
  'link-2': Link2,
  menu: Menu,
  mic: Mic,
  pencil: Pencil,
  'plug-zap': PlugZap,
  plus: Plus,
  power: Power,
  'refresh-cw': RefreshCw,
  'shield-check': ShieldCheck,
  scissors: Scissors,
  signal: Signal,
  star: Star,
  trash: Trash,
  x: X,
} satisfies Record<string, Glyph>;

export type AnimatedIconName = keyof typeof ANIMATE_UI_ICONS;

export function IconeAnimado({ nome, tamanho = 16, className, girando = false }: {
  nome: AnimatedIconName;
  tamanho?: number;
  className?: string;
  girando?: boolean;
}) {
  if (nome === 'refresh-cw') {
    return <RefreshCw size={tamanho} className={className} aria-hidden="true" animation={girando ? 'rotate' : 'default'} animate={girando} loop={girando} animateOnHover={!girando} animateOnTap={!girando} />;
  }

  const GlyphIcon = ANIMATE_UI_ICONS[nome];
  return (
    <AnimateIcon animateOnHover animateOnTap>
      <GlyphIcon size={tamanho} className={className} aria-hidden="true" />
    </AnimateIcon>
  );
}

export const IconeMais = () => <IconeAnimado nome="plus" />;
export const IconeArquivo = () => <IconeAnimado nome="archive" />;
export const IconeMicrofone = () => <IconeAnimado nome="mic" tamanho={20} />;
