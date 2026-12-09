import { rupees } from "../utils";
import Avatar from "./Avatar";

function balanceLabel(net) {
  if (net > 0) return { cls: "pill green", text: "gets back " + rupees(net) };
  if (net < 0) return { cls: "pill red", text: "owes " + rupees(-net) };
  return { cls: "pill neutral", text: "settled up" };
}

export default function Balances({ settlement, byId }) {
  return (
    <div className="card">
      <h3>Balances</h3>
      <ul className="list">
        {settlement.balances.length === 0 && <li className="empty">Add members to begin.</li>}
        {settlement.balances.map((b) => {
          const { cls, text } = balanceLabel(b.net_paise);
          return (
            <li className="row" key={b.member_id}>
              <Avatar member={byId[b.member_id]} />
              <span className="grow">{b.name}</span>
              <span className={cls}>{text}</span>
            </li>
          );
        })}
      </ul>

      <h3 className="spaced">Settle up</h3>
      <ul className="list">
        {settlement.payments.length === 0 && <li className="empty">Nothing to settle yet.</li>}
        {settlement.payments.map((p) => (
          <li className="row" key={p.from_member_id + "-" + p.to_member_id}>
            <Avatar member={byId[p.from_member_id]} />
            <span className="grow">
              {byId[p.from_member_id].name} pays {byId[p.to_member_id].name}
            </span>
            <span className="amount">{rupees(p.amount_paise)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}