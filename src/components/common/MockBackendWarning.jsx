/** Shown only when the mock backend service worker fails to start. */
function MockBackendWarning() {
  return (
    <div className="fh-mock-warning">
      The demo backend couldn&apos;t start in this browser, so listings and login won&apos;t
      work. If you opened this link inside WhatsApp, Instagram or a similar app, open it in
      Safari or Chrome instead.
    </div>
  );
}

export default MockBackendWarning;
