"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#EBEBEB", display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", padding: 16 }}>
        <div style={{ background: "#fff", borderRadius: 16, padding: 32, maxWidth: 480, textAlign: "center", boxShadow: "0 8px 30px rgba(3,59,108,0.12)" }}>
          <h1 style={{ color: "#033B6C", fontSize: 22, margin: 0 }}>Globex hit a serious error</h1>
          <p style={{ color: "#778EA4", fontSize: 14, marginTop: 8 }}>
            Please reload. If the problem continues, call +256 700 000000 — your shipments and payments are unaffected.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 20, background: "#FF6B01", color: "#fff", border: 0, borderRadius: 10, padding: "12px 24px", fontWeight: 800, fontSize: 14, cursor: "pointer" }}
          >
            Reload the app
          </button>
        </div>
      </body>
    </html>
  );
}