import { AnimateIcon } from '@animate-ui/react/icons';
import { LayoutDashboard } from './components/animate-ui/icons/layout-dashboard';
import { UsersRound } from './components/animate-ui/icons/users-round';
import { Plus } from './components/animate-ui/icons/plus';
import { LogOut } from './components/animate-ui/icons/log-out';

const icons = {
  'layout-dashboard': LayoutDashboard,
  'users-round': UsersRound,
  plus: Plus,
  'log-out': LogOut,
} as const;

type AnimatedIconName = keyof typeof icons;

export function IconeAnimado({ nome, tamanho = 16 }: { nome: AnimatedIconName; tamanho?: number }) {
  const Glyph = icons[nome];
  return (
    <AnimateIcon animateOnHover animateOnTap>
      <Glyph size={tamanho} aria-hidden="true" />
    </AnimateIcon>
  );
}