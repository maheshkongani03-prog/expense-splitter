import { useState } from "react";
import { api } from "../api";

export default function Home() {
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");

  async function createGroup(e) {
    e.preventDefault();
    setError("");
    try {
      const group = await api("/api/groups", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      location.hash = group.code;
    } catch (err) {
      setError(err.message);
    }
  }

  function joinGroup(e) {
    e.preventDefault();
    location.hash = joinCode.trim().toUpperCase();
  }

  return (
    <section>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="hero">
        <h1>Split bills, not friendships.</h1>
        <p>Create a group, add expenses, and see exactly who owes whom.</p>
      </div>

      <div className="card">
        <h2>Create a group</h2>
        <form className="form-row" onSubmit={createGroup}>
          <input
            className="input"
            placeholder="Goa Trip"
            maxLength={100}
            autoComplete="off"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="btn">Create</button>
        </form>
      </div>

      <div className="card">
        <h2>Join with a code</h2>
        <form className="form-row" onSubmit={joinGroup}>
          <input
            className="input"
            placeholder="K7P2QX"
            maxLength={16}
            autoComplete="off"
            required
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
          />
          <button className="btn btn-secondary">Open</button>
        </form>
      </div>
    </section>
  );
}