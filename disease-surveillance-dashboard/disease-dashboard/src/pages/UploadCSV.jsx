import { useRef, useState } from 'react';
import { uploadCsv } from '../services/api';
import { Card, ErrorBanner } from '../components/ui/index';
import { Upload, FileText, CheckCircle, X, AlertCircle, Download } from 'lucide-react';

const SAMPLE_CSV = `patient_id,name,age,gender,height,weight,location,bp,heart_rate,symptom_1,symptom_2,symptom_3,disease,date,severity
P001,Arjun Reddy,35,Male,175,78,Hyderabad,120/80,76,Fever,Headache,Rash,Dengue,2024-01-10,HIGH
P002,Priya Sharma,28,Female,162,55,Chennai,110/70,72,Cough,Fatigue,Shortness of breath,Respiratory,2024-01-10,MEDIUM
P003,Ravi Kumar,45,Male,168,80,Mumbai,130/85,82,Chills,Nausea,Sweating,Malaria,2024-01-11,HIGH`;

export default function UploadCSV() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    if (!f.name.endsWith('.csv')) { setError('Only CSV files are supported.'); return; }
    setFile(f); setError(''); setResult(null);
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await uploadCsv(file);
      setResult(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'sample_patients.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6 animate-slide-up">
      <ErrorBanner message={error} />

      {/* Drop zone */}
      <Card>
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className="rounded-2xl flex flex-col items-center justify-center gap-4 cursor-pointer transition-all"
          style={{
            border: `2px dashed ${dragging || file ? 'var(--accent)' : 'var(--border)'}`,
            background: dragging ? 'var(--accent-glow)' : 'var(--bg-secondary)',
            padding: '48px 24px',
            minHeight: 220,
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />

          {file ? (
            <>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-active)' }}>
                <FileText size={24} style={{ color: 'var(--accent)' }} />
              </div>
              <div className="text-center">
                <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{file.name}</p>
                <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setFile(null); setResult(null); }}
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-colors"
                style={{ background: 'var(--border)', color: 'var(--text-muted)' }}>
                <X size={12} /> Remove
              </button>
            </>
          ) : (
            <>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ background: 'var(--border)' }}>
                <Upload size={24} style={{ color: 'var(--text-muted)' }} />
              </div>
              <div className="text-center">
                <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>Drop your CSV here</p>
                <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>or click to browse</p>
              </div>
            </>
          )}
        </div>

        <div className="flex gap-3 mt-4">
          <button className="btn-primary flex-1" onClick={handleUpload} disabled={!file || loading}>
            <Upload size={16} />
            {loading ? 'Uploading...' : 'Upload CSV'}
          </button>
          <button onClick={downloadSample}
            className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors"
            style={{ background: 'var(--border)', color: 'var(--text-secondary)' }}>
            <Download size={14} /> Sample
          </button>
        </div>
      </Card>

      {/* Result */}
      {result && (
        <Card>
          <div className="flex items-center gap-3 mb-4">
            {result.success ? (
              <CheckCircle size={20} style={{ color: 'var(--safe)' }} />
            ) : (
              <AlertCircle size={20} style={{ color: 'var(--danger)' }} />
            )}
            <p className="font-semibold" style={{ color: result.success ? 'var(--safe)' : 'var(--danger)' }}>
              {result.success ? 'Upload Successful' : 'Upload Failed'}
            </p>
          </div>
          <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>{result.message}</p>

          {result.data && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Parsed', value: result.data.totalParsed, color: 'var(--accent)' },
                { label: 'Saved', value: result.data.savedCount, color: 'var(--safe)' },
                { label: 'Skipped', value: result.data.skippedCount, color: 'var(--warn)' },
              ].map(({ label, value, color }) => (
                <div key={label} className="rounded-xl p-3 text-center"
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                  <p className="text-2xl font-bold font-display" style={{ fontFamily: 'Syne', color }}>{value}</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
                </div>
              ))}
            </div>
          )}

          {result.data?.skippedPatientIds?.length > 0 && (
            <div className="mt-4 rounded-xl p-3" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)' }}>
              <p className="text-xs font-semibold mb-1" style={{ color: 'var(--warn)' }}>Skipped (Duplicates)</p>
              <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                {result.data.skippedPatientIds.join(', ')}
              </p>
            </div>
          )}
        </Card>
      )}

      {/* CSV format guide */}
      <Card title="Required CSV Format">
        <div className="rounded-xl p-4 overflow-x-auto" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
          <p className="text-xs font-mono" style={{ color: 'var(--accent)' }}>
            patient_id, name, age, gender, height, weight, location, bp,<br />
            heart_rate, symptom_1, symptom_2, symptom_3, disease, date, severity
          </p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            ['Date formats', 'yyyy-MM-dd, dd/MM/yyyy, MM/dd/yyyy'],
            ['Severity values', 'HIGH, MEDIUM, LOW'],
            ['Max file size', '50 MB'],
            ['Duplicates', 'patient_id duplicates are skipped'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg p-2.5" style={{ background: 'var(--border)' }}>
              <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{k}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{v}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
