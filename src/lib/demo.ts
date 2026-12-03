// FAKE demo members only (see ../import/SAMPLE-FAKE-members.csv). Shown only when NEXT_PUBLIC_DEMO=1.
export const DEMO_ON = process.env.NEXT_PUBLIC_DEMO === '1';
export const DEMO_LOGINS = [
  { surname: 'Example', number: 'FAKE-1001', note: 'Rich profile · 52 matches · all slides' },
  { surname: 'Sample', number: 'FAKE-1003', note: 'Indoor evening regular · 74 matches' },
  { surname: "O'Test-Brown", number: 'FAKE-1006', note: 'Heavy weekend player · 121 matches · tricky surname' },
  { surname: 'Placeholder', number: 'FAKE-1004', note: 'Afternoons, some away matches · 38 matches' },
  { surname: 'Demo', number: 'FAKE-1002', note: 'Sparse · 4 matches · no court data' },
  { surname: 'Testcase', number: 'FAKE-1005', note: 'Very sparse · 1 match' },
  { surname: 'Nomatches', number: 'FAKE-1007', note: 'No 2026 matches · empty state' },
];
