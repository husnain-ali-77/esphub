"use client";

// Last-resort error screen if even the main layout fails to load.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#0a0a0a", color: "#f5f5f5", fontFamily: "system-ui, sans-serif", textAlign: "center", padding: 16 }}>
        <div>
          <h1 style={{ fontSize: 24 }}>EspHub couldn't load</h1>
          <p style={{ color: "#9a9f9b" }}>Something went wrong on our side. Please try again in a moment.</p>
          <button onClick={reset} style={{ marginTop: 16, padding: "10px 18px", borderRadius: 12, border: 0, background: "#34d27b", color: "#050505", fontWeight: 600, cursor: "pointer" }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
