'use client';
import { useRouter } from 'next/navigation';
export default function SignOut() {
  const router = useRouter();
  return <button className="btn btn-ghost btn-sm" onClick={async () => { await fetch('/api/logout', { method: 'POST' }); router.push('/'); router.refresh(); }}>Sign out</button>;
}
