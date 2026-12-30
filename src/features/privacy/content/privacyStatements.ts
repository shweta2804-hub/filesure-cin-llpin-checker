export const PRIVACY_STATEMENTS = [
  { id: 'local-processing', text: 'Identifiers and uploaded files are processed in the browser.' },
  { id: 'no-storage', text: 'Nothing is saved to browser storage by the application.' },
  { id: 'no-trackers', text: 'The application does not use analytics or advertising trackers.' },
  {
    id: 'host-logs',
    text: 'The hosting provider may keep standard request logs for application files.',
  },
] as const;
