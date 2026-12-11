export function CalmLogo({ size = 54, className = '' }: { size?: number; className?: string }) {
  return (
    <div className={`calm-logo ${className}`} style={{ fontSize: size }} aria-label="Calm">
      Calm
    </div>
  );
}
