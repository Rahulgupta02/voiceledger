import { useEffect, useState } from "react";
import { getBillHistory } from "../services/api";
import { RefreshCw, Receipt } from "lucide-react";

export default function TransactionHistory({ refreshKey }) {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadHistory() {
    try {
      setLoading(true);
      setError("");
      const data = await getBillHistory();
      setBills(data);
    } catch {
      setError("Unable to load transaction history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, [refreshKey]);

  const today = new Date().toLocaleDateString("en-CA");

  const todayBills = bills.filter(
    (bill) =>
      new Date(bill.createdAt).toLocaleDateString("en-CA") === today
  );

  const todaySales = todayBills.reduce(
    (sum, bill) => sum + Number(bill.totalAmount),
    0
  );

  return (
    <section className="history-section">
      <div className="section-heading">
        <h3>Sales overview</h3>
        <button className="refresh-button" onClick={loadHistory}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="sales-summary">
        <div>
          <p>Today's sales</p>
          <h2>₹{todaySales.toFixed(2)}</h2>
        </div>
        <div>
          <p>Today's bills</p>
          <h2>{todayBills.length}</h2>
        </div>
      </div>

      <h3 className="history-title">Recent transactions</h3>

      {loading && <p>Loading transactions...</p>}
      {error && <p className="history-error">{error}</p>}

      {!loading && !error && bills.length === 0 && (
        <p className="empty">No transactions yet.</p>
      )}

      {!loading && bills.map((bill) => (
        <div className="history-card" key={bill.billId}>
          <div className="history-card-header">
            <div>
              <strong>
                <Receipt size={15} /> Bill #{bill.billId}
              </strong>
              <p>{new Date(bill.createdAt).toLocaleString("en-IN")}</p>
            </div>
            <strong className="history-amount">
              ₹{Number(bill.totalAmount).toFixed(2)}
            </strong>
          </div>

          <div className="history-items">
            {bill.items.map((item, index) => (
              <span key={index}>
                {item.productName} · {item.quantityGrams}g
              </span>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}