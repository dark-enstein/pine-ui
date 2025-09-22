import React, { useState } from "react";

function BaseModal({ open, title, children, loading, onClose, onSend }) {
  if (!open) return null;
  return (
    <div style={styles.modal} aria-modal="true" role="dialog" aria-labelledby="modalTitle">
      <div style={styles.backdrop} onClick={onClose} />
      <div style={styles.panel}>
        <div style={styles.header}>
          <div id="modalTitle" style={styles.title}>{title}</div>
          <button style={styles.close} onClick={onClose} aria-label="Close">×</button>
        </div>
        <div style={styles.body}>{children}</div>
        <div style={styles.actions}>
          <button style={styles.ghost} onClick={onClose}>Cancel</button>
          <button style={styles.btn} onClick={onSend} disabled={loading}>
            {loading && <span style={styles.spinner} />} Send
          </button>
        </div>
      </div>
    </div>
  );
}

function ProteinSolubilityModal({ open, seq, setSeq, error, loading, onClose, onSend }) {
  return (
    <BaseModal open={open} title="Protein Solubility Predictor" loading={loading} onClose={onClose} onSend={onSend}>
      <label htmlFor="solSeq" style={styles.label}>Protein FASTA / Sequence</label>
      <textarea
        id="solSeq"
        rows={6}
        placeholder=">sp|P0xxxxx| Example\nMSTNPKPQR..."
        value={seq}
        onChange={(e) => setSeq(e.target.value)}
        onKeyDown={(e) => { if (e.metaKey && e.key === "Enter") onSend(); }}
        style={{ ...styles.input, width: "95%", resize: "vertical" }}
        autoFocus
      />
      {error && <div style={styles.error}>{error}</div>}
    </BaseModal>
  );
}

function ProteinProteinInteractionModal({ open, seq1, setSeq1, seq2, setSeq2, error, loading, onClose, onSend }) {
  return (
    <BaseModal open={open} title="Protein–Protein Interaction Predictor" loading={loading} onClose={onClose} onSend={onSend}>
      <label htmlFor="ppiSeq1" style={styles.label}>Protein 1 FASTA / Sequence</label>
      <textarea
        id="ppiSeq1"
        rows={5}
        placeholder=">protA\nMSTNPKPQR..."
        value={seq1}
        onChange={(e) => setSeq1(e.target.value)}
        style={{ ...styles.input, width: "95%", resize: "vertical" }}
      />
      <label htmlFor="ppiSeq2" style={styles.label}>Protein 2 FASTA / Sequence</label>
      <textarea
        id="ppiSeq2"
        rows={5}
        placeholder=">protB\nGHHHHHH..."
        value={seq2}
        onChange={(e) => setSeq2(e.target.value)}
        style={{ ...styles.input, width: "95%", resize: "vertical" }}
      />
      {error && <div style={styles.error}>{error}</div>}
    </BaseModal>
  );
}

export default function App() {
  const [solOpen, setSolOpen] = useState(false);
  const [ppiOpen, setPpiOpen] = useState(false);

  const [solSeq, setSolSeq] = useState("");
  const [ppiSeq1, setPpiSeq1] = useState("");
  const [ppiSeq2, setPpiSeq2] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const isEmptyObject = (obj) => Object.keys(obj || {}).length === 0;

  async function sendSolubility() {
    setError("");
    if (!solSeq.trim()) { setError("Please paste a protein sequence."); return; }
    setLoading(true);
    try {
      const res = await fetch("http://localhost/solubility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seq: solSeq })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || isEmptyObject(data)) throw new Error(data?.detail || "Request failed");
      setResult(data.prediction?.pred ?? data);
      setSolOpen(false);
      setSolSeq("");
    } catch (e) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function sendPPI() {
    setError("");
    if (!ppiSeq1.trim() || !ppiSeq2.trim()) { setError("Enter both sequences."); return; }
    setLoading(true);
    try {
      const res = await fetch("http://localhost/ppi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seq_1: ppiSeq1, seq_2: ppiSeq2 })
      });
      const data = await res.json().catch(() => ({}));
      if (isEmptyObject(data)) throw new Error(data?.detail || "Request failed");
      setResult(data.prediction?.pred ?? data);
      setPpiOpen(false);
      setPpiSeq1("");
      setPpiSeq2("");
    } catch (e) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.h1}>MAMMAL Tools</h1>
        <p style={styles.muted}>Open a modal, POST to your backend, and render the response below.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button style={styles.btn} onClick={() => setSolOpen(true)}>Protein Solubility</button>
          <button style={styles.btn} onClick={() => setPpiOpen(true)}>Protein–Protein Interaction</button>
        </div>

        {result !== null && (
          <div style={styles.card}>
            <div style={styles.muted}>Response</div>
            <pre style={styles.pre}>{typeof result === "string" ? result : JSON.stringify(result, null, 2)}</pre>
          </div>
        )}
      </div>

      {/* Modals */}
      <ProteinSolubilityModal
        open={solOpen}
        seq={solSeq}
        setSeq={setSolSeq}
        error={error}
        loading={loading}
        onClose={() => setSolOpen(false)}
        onSend={sendSolubility}
      />

      <ProteinProteinInteractionModal
        open={ppiOpen}
        seq1={ppiSeq1}
        setSeq1={setPpiSeq1}
        seq2={ppiSeq2}
        setSeq2={setPpiSeq2}
        error={error}
        loading={loading}
        onClose={() => setPpiOpen(false)}
        onSend={sendPPI}
      />
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #0b1020, #0c1328)",
    color: "#e7ecff",
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
  },
  container: { maxWidth: 820, margin: "80px auto", padding: 24, textAlign: "center" },
  h1: { margin: 0, fontWeight: 700, letterSpacing: 0.2 },
  muted: { color: "#9fb0ff" },
  btn: {
    background: "#6ea8fe", color: "#0b1020", border: "none", padding: "12px 16px",
    borderRadius: 10, cursor: "pointer", fontWeight: 600
  },
  ghost: {
    background: "transparent", border: "1px solid #2a3a72", color: "#9fb0ff",
    padding: "10px 14px", borderRadius: 10, cursor: "pointer"
  },
  card: {
    background: "#121a33", border: "1px solid #1e2a52", padding: 20, borderRadius: 14,
    marginTop: 20, textAlign: "left",
  },
  pre: { whiteSpace: "pre-wrap", wordBreak: "break-word", margin: "8px 0 0" },
  modal: { position: "fixed", inset: 0, display: "grid", placeItems: "center", padding: 20 },
  backdrop: { position: "fixed", inset: 0, background: "rgba(0,0,0,.55)", zIndex: 40 },
  panel: {
    width: "100%", maxWidth: 720, background: "#121a33", border: "1px solid #22305f",
    borderRadius: 16, boxShadow: "0 10px 40px rgba(0,0,0,.35)", zIndex: 50
  },
  header: {
    padding: "18px 20px", borderBottom: "1px solid #22305f", display: "flex", justifyContent: "space-between", alignItems: "center"
  },
  title: { fontSize: 18, fontWeight: 700 },
  close: { background: "transparent", border: "none", color: "#9fb0ff", fontSize: 22, cursor: "pointer" },
  body: { padding: "18px 20px", display: "grid", gap: 12 },
  label: { fontSize: 14, color: "#9fb0ff" },
  input: {
    width: "90%", padding: "12px 14px", borderRadius: 10, border: "1px solid #2a3a72",
    background: "#0f1730", color: "#e7ecff", outline: "none"
  },
  actions: { padding: "16px 20px", borderTop: "1px solid #22305f", display: "flex", gap: 12, justifyContent: "flex-end" },
  error: { color: "#ffb3b3", fontSize: 14 },
  spinner: {
    display: "inline-block", width: 16, height: 16, border: "2px solid #cfe0ff", borderTopColor: "transparent",
    borderRadius: "50%", animation: "spin .8s linear infinite", verticalAlign: "-3px", marginRight: 8
  },
};

// Inject keyframes for spinner (works in CRA/Vite)
const style = document.createElement("style");
style.innerHTML = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(style);
