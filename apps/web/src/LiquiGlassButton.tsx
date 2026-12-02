import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { LiquiGlass } from '@liqui-design/glass';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  /** Classe da superfície externa do kernel. */
  glassClassName?: string;
};

/** Botão com a superfície oficial do kernel, sem transformar o botão em uma cor chapada. */
export function LiquiGlassButton({ children, glassClassName = '', className = '', ...props }: Props) {
  return (
    <LiquiGlass
      material="auto"
      profile="squircle"
      finish="classic"
      radius={12}
      frost={0.18}
      blur={2}
      refraction={64}
      bezel={8}
      dispersion={0}
      specular={0.72}
      elevated
      className={`lq-button-shell ${glassClassName}`.trim()}
      contentClassName="lq-button-content"
    >
      <button {...props} className={`lq-button-native ${className}`.trim()}>
        {children}
      </button>
    </LiquiGlass>
  );
}
