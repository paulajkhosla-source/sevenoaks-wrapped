'use client';
export default function SignOut() {
  return (
    <button
      className="btn btn-ghost btn-sm"
      type="button"
      onClick={async () => {
        try {
          await fetch('/api/logout', { method: 'POST', credentials: 'same-origin', cache: 'no-store' });
        } finally {
          // Replace so Back does not return to a cached member page.
          window.location.replace('/');
        }
      }}
    >
      Sign out
    </button>
  );
}
