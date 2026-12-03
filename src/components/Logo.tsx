export default function Logo() {
  // The wordmark is navy + orange, so it always sits on a white pill (same as in the video).
  return (
    <span className="logo-pill">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-extended.png" alt="Sevenoaks Padel Club" width={152} height={34} />
    </span>
  );
}
