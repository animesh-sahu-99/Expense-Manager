import { useState } from 'react';
import { expenseApi } from '../services/api';

interface Props {
    onUploadComplete: () => void;
}

export default function CsvUpload({ onUploadComplete }: Props) {
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
    const [dragOver, setDragOver] = useState(false);

    const handleUpload = async () => {
        if (!file) {
            setMessage({ text: 'Please select a CSV file first', type: 'error' });
            return;
        }
        setLoading(true);
        setMessage(null);
        try {
            const results = await expenseApi.uploadCsv(file);
            const anomalies = results.filter(e => e.anomaly).length;
            setMessage({
                text: `✅ Uploaded ${results.length} expense(s)${anomalies > 0 ? ` — ${anomalies} anomaly/anomalies detected!` : ''}`,
                type: 'success',
            });
            setFile(null);
            onUploadComplete();
        } catch {
            setMessage({ text: 'Failed to upload CSV. Check the format and try again.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && droppedFile.name.endsWith('.csv')) {
            setFile(droppedFile);
        }
    };

    return (
        <div className="card">
            <h2>📄 Upload CSV</h2>
            <p className="text-muted">Format: Date, Amount, VendorName, Description</p>
            <div
                className={`drop-zone ${dragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById('csv-input')?.click()}
            >
                <input
                    id="csv-input"
                    type="file"
                    accept=".csv"
                    style={{ display: 'none' }}
                    onChange={e => setFile(e.target.files?.[0] || null)}
                />
                {file ? (
                    <div className="file-info">
                        <span className="file-icon">📎</span>
                        <span>{file.name}</span>
                        <span className="file-size">({(file.size / 1024).toFixed(1)} KB)</span>
                    </div>
                ) : (
                    <div className="drop-prompt">
                        <span className="drop-icon">⬆️</span>
                        <span>Drag & drop CSV file or click to browse</span>
                    </div>
                )}
            </div>
            <button
                className="btn btn-primary"
                onClick={handleUpload}
                disabled={!file || loading}
            >
                {loading ? 'Uploading...' : 'Upload & Process'}
            </button>
            {message && (
                <div className={`alert alert-${message.type}`}>{message.text}</div>
            )}
        </div>
    );
}
