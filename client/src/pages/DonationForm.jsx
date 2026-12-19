import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { donationApi } from '../services/api.js';
import { CATEGORIES, UNITS, toInputValue } from '../utils/format.js';
import Alert from '../components/Alert.jsx';
import Loader from '../components/Loader.jsx';

const blank = () => ({
  foodName: '', category: CATEGORIES[0], quantity: '', unit: UNITS[0],
  preparedAt: toInputValue(new Date()), bestBefore: toInputValue(new Date(Date.now() + 6 * 3600e3)),
  pickupAddress: '', donorContact: '', description: '',
});

// Same rules as the server (the server is still the final judge)
const validate = (f) => {
  const e = {};
  if (f.foodName.trim().length < 2) e.foodName = 'Enter the food name (at least 2 characters)';
  const q = Number(f.quantity);
  if (!Number.isInteger(q) || q <= 0) e.quantity = 'Quantity must be a positive whole number';
  if (!f.preparedAt) e.preparedAt = 'Preparation time is required';
  if (!f.bestBefore) e.bestBefore = 'Best-before time is required';
  if (f.preparedAt && f.bestBefore) {
    if (new Date(f.bestBefore) <= new Date(f.preparedAt)) e.bestBefore = 'Best-before must be after the preparation time';
    else if (new Date(f.bestBefore) <= new Date()) e.bestBefore = 'Best-before must be in the future';
  }
  if (f.pickupAddress.trim().length < 5) e.pickupAddress = 'Enter the pickup address';
  if (!/^[+\d][\d\s()-]{6,18}$/.test(f.donorContact.trim()) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.donorContact.trim()))
    e.donorContact = 'Enter a valid phone number or email';
  return e;
};

// Defined OUTSIDE the page component so inputs do not lose focus on every keystroke
function Field({ name, label, children, full, error }) {
  return (
    <div className={`field ${full ? 'full' : ''}`}>
      <label htmlFor={name}>{label}</label>
      {children}
      {error && <div className="err" role="alert">{error}</div>}
    </div>
  );
}

export default function DonationForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    donationApi.get(id)
      .then(({ donation: d }) => setForm({
        foodName: d.foodName, category: d.category, quantity: String(d.totalQuantity), unit: d.unit,
        preparedAt: toInputValue(d.preparedAt), bestBefore: toInputValue(d.bestBefore),
        pickupAddress: d.pickupAddress, donorContact: d.donorContact, description: d.description || '',
      }))
      .catch((e) => setFormError(e.message))
      .finally(() => setLoading(false));
  }, [id, editing]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    try {
      const body = { ...form, quantity: Number(form.quantity), preparedAt: new Date(form.preparedAt).toISOString(), bestBefore: new Date(form.bestBefore).toISOString() };
      if (editing) await donationApi.update(id, body); else await donationApi.create(body);
      navigate('/donor/donations', { state: { notice: editing ? 'Donation updated.' : 'Donation created. Receivers can now see it.' } });
    } catch (err) {
      setFormError(err.message);
      if (err.errors) setErrors(err.errors);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;


  return (
    <>
      <Link to="/donor/donations" className="small"><ArrowLeft size={14} /> Back to my donations</Link>
      <div className="page-head" style={{ marginTop: '.75rem' }}><h1>{editing ? 'Edit donation' : 'Add a donation'}</h1></div>
      <Alert type="error">{formError}</Alert>
      <form className="card" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field error={errors.foodName} name="foodName" label="Food name"><input id="foodName" className="input" value={form.foodName} onChange={set('foodName')} maxLength={100} placeholder="e.g. Vegetable biryani" /></Field>
          <Field error={errors.category} name="category" label="Category"><select id="category" value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field error={errors.quantity} name="quantity" label="Quantity"><input id="quantity" type="number" min="1" step="1" className="input" value={form.quantity} onChange={set('quantity')} /></Field>
          <Field error={errors.unit} name="unit" label="Unit"><select id="unit" value={form.unit} onChange={set('unit')}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select></Field>
          <Field error={errors.preparedAt} name="preparedAt" label="Prepared at"><input id="preparedAt" type="datetime-local" className="input" value={form.preparedAt} onChange={set('preparedAt')} /></Field>
          <Field error={errors.bestBefore} name="bestBefore" label="Best before"><input id="bestBefore" type="datetime-local" className="input" value={form.bestBefore} onChange={set('bestBefore')} /></Field>
          <Field error={errors.pickupAddress} name="pickupAddress" label="Pickup address" full><input id="pickupAddress" className="input" value={form.pickupAddress} onChange={set('pickupAddress')} maxLength={250} /></Field>
          <Field error={errors.donorContact} name="donorContact" label="Contact (phone or email)" full><input id="donorContact" className="input" value={form.donorContact} onChange={set('donorContact')} /></Field>
          <Field error={errors.description} name="description" label="Description (optional)" full><textarea id="description" rows={3} value={form.description} onChange={set('description')} maxLength={500} placeholder="Veg or non-veg, packaging, any notes" /></Field>
        </div>
        <div className="row">
          <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create donation'}</button>
          <Link className="btn outline" to="/donor/donations">Cancel</Link>
        </div>
      </form>
    </>
  );
}
