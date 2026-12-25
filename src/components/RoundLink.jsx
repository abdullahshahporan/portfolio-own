import { useId } from 'react';

// Circular link with a ring of text that turns on hover and focus.
export default function RoundLink({ href, label, ring, external = false, onClick }) {
  const pathId = `ring-${useId().replace(/:/g, '')}`;
  return (
    <a className="round-link" href={href} onClick={onClick} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      <svg className="round-ring" viewBox="0 0 100 100" aria-hidden="true">
        <defs><path id={pathId} d="M50,50 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0" /></defs>
        <text><textPath href={`#${pathId}`}>{ring}</textPath></text>
      </svg>
      <span className="round-label">{label}</span>
    </a>
  );
}
