import { rupees } from "../utils";

export default function ExpenseList({ expenses, byId, onEdit, onDelete }) {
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
            <div className="actions">
              <button className="link" type="button" onClick={() => onEdit(expense)}>
                Edit
              </button>
              <button className="link danger" type="button" onClick={() => onDelete(expense)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}