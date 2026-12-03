import { redirect } from 'next/navigation';
import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import LoginForm from '@/components/LoginForm';
import { currentMemberId } from '@/lib/auth';
import { findById } from '@/lib/members';
import { DEMO_ON } from '@/lib/demo';
export const dynamic = 'force-dynamic';

export default async function Home() {
  const id = await currentMemberId(); if (id && findById(id)) redirect('/wrapped');
  return (
    <>
      <header className="topbar"><Logo /></header>
      <main id="main" className="wrap">
        <div className="login">
          <div className="hero">
            <h1><span className="your">Your</span><span className="year">2026</span><span className="padel">Padel</span><span className="wrapped">Wrapped</span></h1>
            <p className="lede">Every match, streak and home court from your year at Sevenoaks Padel Club, as a video made just for you.</p>
          </div>
          <div><LoginForm demo={DEMO_ON} /></div>
        </div>
      </main>
      <Footer />
    </>
  );
}
