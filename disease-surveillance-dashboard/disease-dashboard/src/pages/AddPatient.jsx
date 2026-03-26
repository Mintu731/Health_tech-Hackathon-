import { useState } from 'react';
import { addPatient } from '../services/api';
import { Card, ErrorBanner } from '../components/ui/index';
import { UserPlus, CheckCircle } from 'lucide-react';

const INIT = {
  patientId: '', name: '', age: '', gender: 'Male',
  height: '', weight: '', location: '', bp: '',
  heartRate: '', symptom1: '', symptom2: '', symptom3: '',
  disease: '', date: '', severity: 'MEDIUM',
};

const DISEASES = ['Dengue', 'Malaria', 'Respiratory', 'COVID', 'Cholera', 'Chikungunya', 'Other'];
const SEVERITIES = ['HIGH', 'MEDIUM', 'LOW'];

const Field = ({ label, id, type = 'text', ...rest }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</label>
    <input id={id} type={type} className="input-field" {...rest} />
  </div>
);

const SelectField = ({ label, value, onChange, options, required }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</label>
    <select value={value} onChange={onChange} className="input-field" required={required}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

export default function AddPatient() {
  const [form, setForm] = useState(INIT);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess(null);
    try {
      const payload = {
        ...form,
        age: Number(form.age),
        height: Number(form.height),
        weight: Number(form.weight),
        heartRate: Number(form.heartRate),
      };
      const res = await addPatient(payload);
      setSuccess(res.data);
      setForm(INIT);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-slide-up">
      <ErrorBanner message={error} />

      {success && (
        <div className="rounded-2xl p-4 mb-4 flex items-center gap-3"
          style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
          <CheckCircle size={18} style={{ color: 'var(--safe)' }} />
          <div>
            <p className="font-semibold text-sm" style={{ color: 'var(--safe)' }}>Patient added successfully</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{success.message}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Card>
          <div className="flex items-center gap-2 mb-6">
            <UserPlus size={18} style={{ color: 'var(--accent)' }} />
            <h2 className="section-title">Patient Information</h2>
          </div>

          {/* Basic info */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Field label="Patient ID *" value={form.patientId} onChange={set('patientId')} placeholder="P100" required />
            <Field label="Full Name *" value={form.name} onChange={set('name')} placeholder="Arjun Reddy" required />
            <Field label="Age *" type="number" value={form.age} onChange={set('age')} placeholder="35" min={0} max={150} required />
            <SelectField label="Gender *" value={form.gender} onChange={set('gender')} options={['Male', 'Female', 'Other']} required />
            <Field label="Height (cm) *" type="number" value={form.height} onChange={set('height')} placeholder="175" required />
            <Field label="Weight (kg) *" type="number" value={form.weight} onChange={set('weight')} placeholder="78" required />
          </div>

          <div className="h-px mb-6" style={{ background: 'var(--border)' }} />

          {/* Medical */}
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-secondary)' }}>Medical Details</h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Field label="Location *" value={form.location} onChange={set('location')} placeholder="Hyderabad" required />
            <Field label="Blood Pressure *" value={form.bp} onChange={set('bp')} placeholder="120/80" required />
            <Field label="Heart Rate (bpm) *" type="number" value={form.heartRate} onChange={set('heartRate')} placeholder="76" required />
            <Field label="Date *" type="date" value={form.date} onChange={set('date')} required />
            <SelectField label="Disease *" value={form.disease} onChange={set('disease')} options={['', ...DISEASES]} required />
            <SelectField label="Severity *" value={form.severity} onChange={set('severity')} options={SEVERITIES} required />
          </div>

          <div className="h-px mb-6" style={{ background: 'var(--border)' }} />

          {/* Symptoms */}
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-secondary)' }}>Symptoms</h3>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <Field label="Symptom 1 *" value={form.symptom1} onChange={set('symptom1')} placeholder="Fever" required />
            <Field label="Symptom 2" value={form.symptom2} onChange={set('symptom2')} placeholder="Headache" />
            <Field label="Symptom 3" value={form.symptom3} onChange={set('symptom3')} placeholder="Rash" />
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary" disabled={loading}>
              <UserPlus size={16} />
              {loading ? 'Saving...' : 'Add Patient'}
            </button>
            <button type="button" onClick={() => { setForm(INIT); setError(''); setSuccess(null); }}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{ background: 'var(--border)', color: 'var(--text-secondary)' }}>
              Reset Form
            </button>
          </div>
        </Card>
      </form>
    </div>
  );
}
