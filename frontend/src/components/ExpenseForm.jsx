import { useState } from "react";
import { api } from "../api";

export default function ExpenseForm({ group, onAdded }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [excluded, setExcluded] = useState([]);
  const [error, setError] = useState("");

  if (group.members.length === 0) return null;

  const payer = group.members.some((m) => String(m.id) === paidBy)
    ? paidBy
    : String(group.members[0].id);

  function toggle(id) {
    setExcluded((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
    );
  }

  async function addExpense(e) {
    e.preventDefault();
    setError("");
    const participantIds = group.members
      .filter((m) => !excluded.includes(m.id))
      .map((m) => m.id);
    try {
      await api("/api/groups/" + encodeURIComponent(group.code) + "/expenses", {
        method: "POST",
        body: JSON.stringify({
          description,
          amount,
          paid_by: Number(payer),
          participant_ids: participantIds,
        }),
      });
      setDescription("");
      setAmount("");
      onAdded();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h3>Add expense</h3>
      {error && <p className="error" role="alert">{error}</p>}
      <form className="form-stack" onSubmit={addExpense}>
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
        <button className="btn">Add expense</button>
      </form>
    </div>
  );
}