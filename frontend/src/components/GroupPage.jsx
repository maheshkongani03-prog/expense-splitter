import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import Members from "./Members";
import ExpenseForm from "./ExpenseForm";
import Balances from "./Balances";
import ExpenseList from "./ExpenseList";

export default function GroupPage({ code }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      const base = "/api/groups/" + encodeURIComponent(code);
      const [group, expenses, settlement] = await Promise.all([
        api(base),
        api(base + "/expenses"),
        api(base + "/balances"),
      ]);
      setData({ group, expenses, settlement });
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [code]);

  useEffect(() => {
    load();
  }, [load]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Could not copy. Select the code and copy it manually.");
    }
  }
async function deleteExpense(expense) {
  if (!window.confirm('Delete "' + expense.description + '"?')) return;
  try {
    await api(
      "/api/groups/" + encodeURIComponent(code) + "/expenses/" + expense.id,
      { method: "DELETE" }
    );
    if (editing && editing.id === expense.id) setEditing(null);
    load();
  } catch (err) {
    setError(err.message);
  }
}
  const back = (
    <button className="link" onClick={() => { location.hash = ""; }}>
      &larr; All groups
    </button>
  );

  if (!data) {
    return (
      <div className="card">
        {back}
        {error ? <p className="error" role="alert">{error}</p> : <p className="muted">Loading...</p>}
      </div>
    );
  }

  const { group, expenses, settlement } = data;
  const byId = {};
  for (const member of group.members) byId[member.id] = member;

  return (
    <section>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="card group-head">
        {back}
        <h2>{group.name}</h2>
        <div className="code-row">
          <span className="muted">Share code</span>
          <span className="code">{group.code}</span>
          <button className="btn btn-small btn-secondary" type="button" onClick={copyCode}>
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      <Balances settlement={settlement} byId={byId} />
      <Members group={group} onChanged={load} />
      <ExpenseForm
        key={editing ? editing.id : "new"}
        group={group}
        editing={editing}
        onDone={() => { setEditing(null); load(); }}
        onCancel={() => setEditing(null)}
        />
      <ExpenseList
        expenses={expenses}
        byId={byId}
        onEdit={setEditing}
        onDelete={deleteExpense}
        />
    </section>
  );
}