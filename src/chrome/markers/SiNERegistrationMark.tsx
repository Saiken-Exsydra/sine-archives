export function SiNERegistrationMark({ variant = 'cross' }: { variant?: 'crop' | 'cross' }) {
  return variant === 'crop'
    ? <span className="sine-crop sine-brackets" aria-hidden="true" />
    : <svg className="sine-cross" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
        <path fill="none" stroke="currentColor" d="M8 0v5m0 6v5M0 8h5m6 0h5M6 6h4v4H6z" />
      </svg>;
}
