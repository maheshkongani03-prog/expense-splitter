import { useEffect, useRef, useState } from "react";
import { api } from "../api";

export default function ExpenseForm({ group, editing, onDone, onCancel }) {
  const [description, setDescription] = useState(editing ? editing.description : "");
  const [amount, setAmount] = useState(
    editing ? (editing.amount_paise / 100).toFixed(2) : ""
  );
  const [paidBy, setPaidBy] = useState(editing ? String(editing.paid_by) : "");
  const [excluded, setExcluded] = useState(() => {
    if (!editing) return [];
    const inSplit = editing.splits.map((s) => s.member_id);
    return group.members.filter((m) => !inSplit.includes(m.id)).map((m) => m.id);
  });
  const [error, setError] = useState("");
  const cardRef = useRef(null);

  useEffect(() => {
    if (editing && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [editing]);

  if (group.members.length === 0) return null;

  const payer = group.members.some((m) => String(m.id) === paidBy)
    ? paidBy
    : String(group.members[0].id);

  function toggle(id) {
    setExcluded((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
    );
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    const participantIds = group.members
      .filter((m) => !excluded.includes(m.id))
      .map((m) => m.id);
    const base = "/api/groups/" + encodeURIComponent(group.code) + "/expenses";
    try {
      await api(editing ? base + "/" + editing.id : base, {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify({
          description,
          amount,
          paid_by: Number(payer),
          participant_ids: participantIds,
        }),
      });
      if (!editing) {
        setDescription("");
        setAmount("");
      }
      onDone();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card" ref={cardRef}>
      <h3>{editing ? "Edit expense" : "Add expense"}</h3>
      {error && <p className="error" role="alert">{error}</p>}
      <form className="form-stack" onSubmit={submit}>
        <input
          className="input"
          placeholder="What was it for? e.g. Dinner"
          maxLength={200}
          autoComplete="off"
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          className="input"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Amount in ₹"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <select className="input" value={payer} onChange={(e) => setPaidBy(e.target.value)}>
          {group.members.map((m) => (
            <option key={m.id} value={m.id}>
              Paid by {m.name}
            </option>
          ))}
        </select>
        <div>
          <div className="label">Split between</div>
          <div className="people">
            {group.members.map((m) => (
              <label key={m.id}>
                <input
                  type="checkbox"
                  checked={!excluded.includes(m.id)}
                  onChange={() => toggle(m.id)}
                />
                {m.name}
              </label>
            ))}
          </div>
        </div>
        <button className="btn">{editing ? "Save changes" : "Add expense"}</button>
        {editing && (
          <button className="btn btn-secondary" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </form>
    </div>
  );
}