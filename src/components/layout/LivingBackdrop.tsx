interface LivingBackdropProps {
  pathname?: string;
}

/**
 * Lightweight zero-JS ambient radial tint matching the warm Botanical Ledger
 * canvas. Avoids canvas loops, scroll/pointer listeners, and heavy GPU blurs.
 */
export function LivingBackdrop({ pathname = '/' }: LivingBackdropProps) {
  const isLogin = pathname === '/login';

  return (
    <div
      data-testid="living-backdrop"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          background: isLogin
            ? 'radial-gradient(60% 55% at 18% 20%, rgb(var(--sd-moss-tint) / 0.55) 0%, transparent 70%), radial-gradient(48% 48% at 88% 82%, rgb(var(--sd-copper-tint) / 0.4) 0%, transparent 72%)'
            : 'radial-gradient(55% 45% at 85% 12%, rgb(var(--sd-moss-tint) / 0.42) 0%, transparent 70%), radial-gradient(45% 40% at 30% 90%, rgb(var(--sd-copper-tint) / 0.25) 0%, transparent 75%)',
        }}
      />
    </div>
  );
}
