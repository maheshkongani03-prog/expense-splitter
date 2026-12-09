import { rupees } from "../utils";

export default function ExpenseList({ expenses, byId }) {
  return (
    <div className="card">
      <h3>Expenses</h3>
      <ul className="list">
        {expenses.length === 0 && <li className="empty">No expenses yet.</li>}
        {expenses.map((expense) => (
          <li key={expense.id}>
            <div className="row">
              <div className="grow">
                <div className="expense-title">{expense.description}</div>
                <div className="muted">{byId[expense.paid_by].name} paid</div>
              </div>
              <span className="amount">{rupees(expense.amount_paise)}</span>
            </div>
            <div className="muted">
              {expense.splits
                .map((s) => byId[s.member_id].name + " " + rupees(s.share_paise))
                .join(" · ")}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}