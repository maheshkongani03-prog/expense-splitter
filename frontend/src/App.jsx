import Home from "./components/Home";
import GroupPage from "./components/GroupPage";
import { useHashCode } from "./hooks";

export default function App() {
  const code = useHashCode();

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="logo">₹</span>
          <span className="brand">Expense Splitter</span>
        </div>
      </header>
      <main>
        {code ? <GroupPage key={code} code={code} /> : <Home />}
      </main>
    </>
  );
}