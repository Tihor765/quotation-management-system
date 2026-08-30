import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

function QuotationList() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadQuotations = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('quotations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setQuotations(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadQuotations();
  }, []);

  const deleteQuotation = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this quotation?'
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from('quotations')
      .delete()
      .eq('id', id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setQuotations((prev) =>
      prev.filter((quotation) => quotation.id !== id)
    );

    setMessage('Quotation deleted successfully.');
  };

  if (loading) {
    return (
      <section className="quotation-list">
        <h2>Saved Quotations</h2>
        <p>Loading quotations...</p>
      </section>
    );
  }

  return (
    <section className="quotation-list">
      <div className="list-header">
        <div>
          <h2>Saved Quotations</h2>
          <p>View and manage your quotations.</p>
        </div>

        <button onClick={loadQuotations} className="refresh-btn">
          Refresh
        </button>
      </div>

      {message && <p className="list-message">{message}</p>}

      {quotations.length === 0 ? (
        <div className="empty-list">
          <p>No quotations found.</p>
        </div>
      ) : (
        <div className="quotation-table-wrapper">
          <table className="quotation-table">
            <thead>
              <tr>
                <th>Quotation No.</th>
                <th>Customer</th>
                <th>Company</th>
                <th>Date</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {quotations.map((quotation) => (
                <tr key={quotation.id}>
                  <td>
                    <strong>{quotation.quotation_number}</strong>
                  </td>

                  <td>{quotation.customer_name}</td>

                  <td>{quotation.company_name || '-'}</td>

                  <td>{quotation.quotation_date}</td>

                  <td>
                    ₹{Number(quotation.total).toFixed(2)}
                  </td>

                  <td>
                    <button
                      className="delete-quotation-btn"
                      onClick={() =>
                        deleteQuotation(quotation.id)
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default QuotationList;
