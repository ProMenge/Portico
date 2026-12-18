export function PorticoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 22" aria-hidden="true" className={className}>
      <path className="col" fillRule="evenodd" d="M0 22V9a9 9 0 0 1 18 0v13zM6 22v-8a3 3 0 0 1 6 0v8z" />
    </svg>
  );
}

export function AssistantMark() {
  return (
    <svg viewBox="0 0 14 16" aria-hidden="true">
      <path d="M0 16V7a7 7 0 0 1 14 0v9z" />
    </svg>
  );
}
