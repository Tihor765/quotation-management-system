import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import QuotationList from './QuotationList';
function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div className="center">Loading...</div>;
  }

  if (!session) {
    return <Login />;
  }

  return <Dashboard session={session} />;
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!email || !password) {
      setMessage('Please enter email and password.');
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Quotation Management</h1>
        <p className="subtitle">Software Quotation Management System</p>

        <form onSubmit={handleLogin}>
          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {message && <p className="error">{message}</p>}
      </div>
    </div>
  );
}

function Dashboard({ session }) {
  const [showQuotation, setShowQuotation] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (showQuotation) {
    return (
      <QuotationForm
        session={session}
        onBack={() => setShowQuotation(false)}
      />
    );
  }

  return (
    <div className="dashboard">
      <header className="navbar">
        <h2>Quotation Management System</h2>

        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </header>

      <main className="dashboard-content">
        <h1>Welcome!</h1>

        <p className="user-email">
          Logged in as: <strong>{session.user.email}</strong>
        </p>

        <div className="dashboard-card">
          <h2>Quotation Management</h2>
          <p>Create and manage software quotations.</p>

          <button
            className="primary-btn"
            onClick={() => setShowQuotation(true)}
          >
            Create New Quotation
          </button>
        </div>
                <QuotationList />

      </main>
    </div>
  );
}

function QuotationForm({ session, onBack }) {
  const [customer, setCustomer] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    quotationDate: new Date().toISOString().split('T')[0],
    validUntil: '',
  });

  const [gstRate, setGstRate] = useState(18);

  const [items, setItems] = useState([
    {
      product_name: '',
      quantity: 1,
      unit_price: 0,
      discount: 0,
    },
  ]);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const updateCustomer = (field, value) => {
    setCustomer((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        product_name: '',
        quantity: 1,
        unit_price: 0,
        discount: 0,
      },
    ]);
  };

  const removeItem = (index) => {
    if (items.length === 1) return;

    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const calculateItemAmount = (item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unit_price) || 0;
    const discount = Number(item.discount) || 0;

    const gross = quantity * unitPrice;
    const discountAmount = gross * (discount / 100);

    return gross - discountAmount;
  };

  const subtotal = items.reduce(
    (sum, item) => sum + calculateItemAmount(item),
    0
  );

  const gst = subtotal * (Number(gstRate) / 100);

  const total = subtotal + gst;

  const generateQuotationNumber = () => {
    const randomNumber = Math.floor(1000 + Math.random() * 9000);
    return `QT-${new Date().getFullYear()}-${randomNumber}`;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!customer.name.trim()) {
      setMessage('Customer name is required.');
      return;
    }

    if (!customer.email.trim()) {
      setMessage('Customer email is required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      setMessage('Please enter a valid email address.');
      return;
    }

    if (items.some((item) => !item.product_name.trim())) {
      setMessage('Please enter a product name for every row.');
      return;
    }

    if (
      items.some(
        (item) =>
          Number(item.quantity) <= 0 || Number(item.unit_price) < 0
      )
    ) {
      setMessage('Quantity must be greater than 0 and price cannot be negative.');
      return;
    }

    setSaving(true);

    const quotationNumber = generateQuotationNumber();

    const { data: quotation, error: quotationError } = await supabase
      .from('quotations')
      .insert({
        quotation_number: quotationNumber,
        customer_name: customer.name,
        company_name: customer.company,
        email: customer.email,
        phone: customer.phone,
        quotation_date: customer.quotationDate,
        valid_until: customer.validUntil || null,
        subtotal: subtotal.toFixed(2),
        gst: gst.toFixed(2),
        total: total.toFixed(2),
      })
      .select()
      .single();

    if (quotationError) {
      setSaving(false);
      setMessage(quotationError.message);
      return;
    }

    const quotationItems = items.map((item) => ({
      quotation_id: quotation.id,
      product_name: item.product_name,
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      discount: Number(item.discount),
      amount: calculateItemAmount(item).toFixed(2),
    }));

    const { error: itemsError } = await supabase
      .from('quotation_items')
      .insert(quotationItems);

    setSaving(false);

    if (itemsError) {
      setMessage(itemsError.message);
      return;
    }

    setMessage(`Quotation ${quotationNumber} saved successfully!`);

    setCustomer({
      name: '',
      company: '',
      email: '',
      phone: '',
      quotationDate: new Date().toISOString().split('T')[0],
      validUntil: '',
    });

    setItems([
      {
        product_name: '',
        quantity: 1,
        unit_price: 0,
        discount: 0,
      },
    ]);
  };

  return (
    <div className="quotation-page">
      <header className="navbar">
        <h2>Quotation Management System</h2>

        <div className="nav-actions">
          <span>{session.user.email}</span>
          <button onClick={onBack} className="back-btn">
            Dashboard
          </button>
        </div>
      </header>

      <main className="quotation-container">
        <div className="page-heading">
          <div>
            <h1>Create New Quotation</h1>
            <p>Enter customer and product details.</p>
          </div>
        </div>

        <form onSubmit={handleSave}>
          <section className="form-section">
            <h2>Customer Details</h2>

            <div className="form-grid">
              <div>
                <label>Customer Name *</label>
                <input
                  type="text"
                  value={customer.name}
                  onChange={(e) =>
                    updateCustomer('name', e.target.value)
                  }
                  placeholder="Enter customer name"
                />
              </div>

              <div>
                <label>Company Name</label>
                <input
                  type="text"
                  value={customer.company}
                  onChange={(e) =>
                    updateCustomer('company', e.target.value)
                  }
                  placeholder="Enter company name"
                />
              </div>

              <div>
                <label>Email *</label>
                <input
                  type="email"
                  value={customer.email}
                  onChange={(e) =>
                    updateCustomer('email', e.target.value)
                  }
                  placeholder="customer@example.com"
                />
              </div>

              <div>
                <label>Phone</label>
                <input
                  type="tel"
                  value={customer.phone}
                  onChange={(e) =>
                    updateCustomer('phone', e.target.value)
                  }
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <label>Quotation Date *</label>
                <input
                  type="date"
                  value={customer.quotationDate}
                  onChange={(e) =>
                    updateCustomer('quotationDate', e.target.value)
                  }
                />
              </div>

              <div>
                <label>Valid Until</label>
                <input
                  type="date"
                  value={customer.validUntil}
                  onChange={(e) =>
                    updateCustomer('validUntil', e.target.value)
                  }
                />
              </div>
            </div>
          </section>

          <section className="form-section">
            <div className="section-header">
              <h2>Products</h2>

              <button
                type="button"
                className="add-btn"
                onClick={addItem}
              >
                + Add Product
              </button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Product / Service</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Discount %</th>
                    <th>Amount</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <input
                          type="text"
                          value={item.product_name}
                          onChange={(e) =>
                            updateItem(
                              index,
                              'product_name',
                              e.target.value
                            )
                          }
                          placeholder="Product name"
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(
                              index,
                              'quantity',
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unit_price}
                          onChange={(e) =>
                            updateItem(
                              index,
                              'unit_price',
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          value={item.discount}
                          onChange={(e) =>
                            updateItem(
                              index,
                              'discount',
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td className="amount-cell">
                        ?{calculateItemAmount(item).toFixed(2)}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => removeItem(index)}
                          disabled={items.length === 1}
                        >
                          �
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="summary-section">
            <div className="gst-control">
              <label>GST %</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={gstRate}
                onChange={(e) => setGstRate(e.target.value)}
              />
            </div>

            <div className="summary">
              <div>
                <span>Subtotal</span>
                <strong>?{subtotal.toFixed(2)}</strong>
              </div>

              <div>
                <span>GST ({gstRate}%)</span>
                <strong>?{gst.toFixed(2)}</strong>
              </div>

              <div className="grand-total">
                <span>Grand Total</span>
                <strong>?{total.toFixed(2)}</strong>
              </div>
            </div>
          </section>

          {message && (
            <div className="success-message">
              {message}
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onBack}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-btn"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Quotation'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default App;

