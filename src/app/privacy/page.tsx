import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Privacy notice · Padel Wrapped' };
export default function Privacy() {
  return (
    <>
      <header className="topbar"><Logo /><a className="btn btn-ghost btn-sm" href="/">Back</a></header>
      <main id="main" className="wrap"><article className="legal">
        <p className="draft">DRAFT for Sevenoaks Padel Club to review and approve. Not legal advice.</p>
        <h1>Privacy notice: Padel Wrapped</h1>
        <h2>Who is responsible</h2><p>Sevenoaks Padel Club is the controller of your information. [Club legal name, address and contact email to be added.]</p>
        <h2>What we use</h2><p>Your surname and member number (to find your own video), and your 2026 court bookings: dates, times, courts, and, if the club provides them, your playing level and membership type. We do not use other players’ names, scores, phone numbers or addresses.</p>
        <h2>Why</h2><p>To make your personal 2026 Padel Wrapped video and summary. [Lawful basis to be confirmed by the club, for example consent or legitimate interests.]</p>
        <h2>Who sees it</h2><p>Only you, once you sign in. Your video is stored privately and is not listed anywhere. Links to it expire within minutes. Hosting and storage providers process data for us under agreement. [Providers and regions to be confirmed.]</p>
        <h2>How long we keep it</h2><p>[Retention period to be agreed, for example until 31 March 2027.] After that, videos and source data are deleted.</p>
        <h2>Your rights</h2><p>You can ask to see, correct or delete your information, or opt out, by contacting the club at [contact email to be added]. You can also complain to the Information Commissioner’s Office (ico.org.uk).</p>
        <h2>Security</h2><p>Sign-in attempts are limited and monitored. Please don’t share your details. Sharing your video is your choice.</p>
      </article></main>
      <Footer />
    </>
  );
}
