"use client";
import { useActionState } from "react";
import { addRelation, type RelationState } from "./actions";

export function RelationForm() {
  const [state, action, pending] = useActionState<RelationState, FormData>(addRelation, {});
  return (
    <form action={action} className="panel" style={{ padding: 12, marginTop: 12 }}>
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)", marginBottom: 6 }}>
        Record a relationship
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div className="field">
          <label htmlFor="above">Above</label>
          <input id="above" name="above" inputMode="numeric" placeholder="104" required className="num" />
        </div>
        <div className="field">
          <label htmlFor="below">Below</label>
          <input id="below" name="below" inputMode="numeric" placeholder="112" required className="num" />
        </div>
      </div>
      <button className="primary" disabled={pending}>{pending ? "Checking sequence…" : "Record relationship"}</button>
      {state.error && <div className="msg-err" style={{ marginTop: 8 }}>{state.error}</div>}
      {state.ok && <div className="msg-ok" style={{ marginTop: 8 }}>{state.ok}</div>}
    </form>
  );
}
