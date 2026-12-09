import { useState } from "react";
import { api } from "../api";
import Avatar from "./Avatar";

export default function Members({ group, onChanged }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function addMember(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/api/groups/" + encodeURIComponent(group.code) + "/members", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      setName("");
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h3>Members</h3>
      {error && <p className="error" role="alert">{error}</p>}
      <ul className="chips">
        {group.members.map((member) => (
          <li className="chip" key={member.id}>
            <Avatar member={member} />
            <span>{member.name}</span>
          </li>
        ))}
      </ul>
      <form className="form-row" onSubmit={addMember}>
        <input
          className="input"
          placeholder="Add a member, e.g. Ravi"
          maxLength={100}
          autoComplete="off"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="btn">Add</button>
      </form>
    </div>
  );
}