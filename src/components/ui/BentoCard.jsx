/**
 * Neo-Brutalist Bento Card Container
 * Governed by design.md Section 4 & 5C.
 */
export function BentoCard({ children, tone = 'dark', className = '', as: Component = 'div', ...props }) {
  const classes = ['bento-card', `bento-card--${tone}`, className].filter(Boolean).join(' ');

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
}
