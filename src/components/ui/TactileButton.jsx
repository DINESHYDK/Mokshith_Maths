/**
 * Tactile 3D Arcade Button
 * Implements the push-down neo-brutalist button physics from design.md Section 5B & 6.1.
 */
export function TactileButton({
  children,
  variant = 'dark',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = [
    'tactile-btn',
    `tactile-btn--${variant}`,
    size === 'lg' ? 'tactile-btn--lg' : '',
    fullWidth ? 'tactile-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
