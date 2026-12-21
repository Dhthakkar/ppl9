import React, { useState } from 'react';
import { X, Upload, FileSpreadsheet, Image as ImageIcon, Trash2, CheckCircle2 } from 'lucide-react';
import { DonationUpload } from '../types';
import { formatINR } from '../services/cricketEngine';

interface Props {
  unlocked: boolean;
  onUnlock: (pin: string) => void;
  uploads: DonationUpload[];
  onAddUpload: (item: DonationUpload) => void;
  onDeleteUpload: (id: string) => void;
  onClose: () => void;
}

export const AdminDonationModal: React.FC<Props> = ({
  unlocked,
  onUnlock,
  uploads,
  onAddUpload,
  onDeleteUpload,
  onClose,
}) => {
  const [pin, setPin] = useState('');
  const [label, setLabel] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const totalUploaded = uploads.reduce((sum, u) => sum + Number(u.amount || 0), 0);

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isCsv = file.name.toLowerCase().endsWith('.csv') || file.name.toLowerCase().endsWith('.txt');

    if (isCsv) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        let parsedTotal = 0;
        let dataRows = 0;
        lines.slice(1).forEach((line) => {
          const cols = line.split(',');
          const numericCandidates = cols
            .map((c) => Number(c.replace(/[^0-9.]/g, '')))
            .filter((n) => !Number.isNaN(n) && n >= 50 && n < 10000000);
          if (numericCandidates.length > 0) {
            parsedTotal += numericCandidates[numericCandidates.length - 1];
            dataRows++;
          }
        });
        const finalAmt = parsedTotal > 0 ? parsedTotal : Number(manualAmount) || 0;
        onAddUpload({
          id: `D-${Date.now()}`,
          type: 'excel',
          fileName: file.name,
          uploadedAt: new Date().toLocaleString(),
          donorOrLabel: label.trim() || file.name,
          rowCount: dataRows || Math.max(0, lines.length - 1),
          amount: finalAmt,
          notes: notes.trim() || 'CSV parsed & staged for Gaushala ledger',
        });
        setLabel('');
        setManualAmount('');
        setNotes('');
        setStatusMsg(`Imported ${file.name} (${dataRows} rows · ${formatINR(finalAmt)})`);
      };
      reader.readAsText(file);
    } else {
      const finalAmt = Number(manualAmount) || 0;
      onAddUpload({
        id: `D-${Date.now()}`,
        type: 'excel',
        fileName: file.name,
        uploadedAt: new Date().toLocaleString(),
        donorOrLabel: label.trim() || file.name,
        amount: finalAmt,
        notes: notes.trim() || 'Excel sheet staged for committee verification & AI formatting',
      });
      setLabel('');
      setManualAmount('');
      setNotes('');
      setStatusMsg(`Staged Excel file: ${file.name}`);
    }
    e.target.value = '';
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const finalAmt = Number(manualAmount) || 0;
      onAddUpload({
        id: `P-${Date.now()}`,
        type: 'photo',
        fileName: file.name,
        uploadedAt: new Date().toLocaleString(),
        donorOrLabel: label.trim() || file.name,
        amount: finalAmt,
        previewDataUrl: String(reader.result || ''),
        notes: notes.trim() || 'Donation receipt photo staged for verification',
      });
      setLabel('');
      setManualAmount('');
      setNotes('');
      setStatusMsg(`Staged receipt photo: ${file.name}`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto" onClick={onClose}>
      <div className="w-full max-w-2xl glass-card rounded-2xl border border-indigo-400/40 p-5 space-y-4 text-xs my-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black text-white">Committee Admin Studio — Gaushala Donation Uploads</h3>
            <p className="text-[11px] text-slate-400">
              Upload Excel/CSV sheets or donation receipt photos for Shree Jalaram Gaushala, Bhabhar.
            </p>
          </div>
          <button onClick={onClose} aria-label="Close admin modal" className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {!unlocked ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUnlock(pin);
            }}
            className="space-y-3"
          >
            <p className="text-slate-300">
              Enter Committee Admin PIN (demo PIN: <strong>2026</strong>).
            </p>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter PIN (2026)"
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-black">
              Unlock Committee Uploader
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-2.5">
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Batch / Donor Name (optional)"
                className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
              />
              <input
                type="number"
                min={0}
                value={manualAmount}
                onChange={(e) => setManualAmount(e.target.value)}
                placeholder="Verified ₹ Amount (optional)"
                className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
              />
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Note (e.g. Day 1 collection)"
                className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-white"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="cursor-pointer rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-dashed border-emerald-400/50 p-4 flex flex-col items-center justify-center text-center gap-1.5 transition">
                <FileSpreadsheet className="w-6 h-6 text-emerald-400" />
                <span className="font-black text-emerald-200">Upload Excel / CSV Sheet</span>
                <span className="text-[11px] text-slate-400">.xlsx, .xls, or .csv donation ledger</span>
                <input type="file" accept=".xlsx,.xls,.csv" onChange={handleExcelUpload} className="hidden" />
              </label>

              <label className="cursor-pointer rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-dashed border-amber-400/50 p-4 flex flex-col items-center justify-center text-center gap-1.5 transition">
                <ImageIcon className="w-6 h-6 text-amber-400" />
                <span className="font-black text-amber-200">Upload Donation Photo / Receipt</span>
                <span className="text-[11px] text-slate-400">.jpg, .png, or .webp receipt image</span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>

            {statusMsg && (
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3 py-2 flex items-center gap-2 text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}

            <div className="rounded-xl bg-navy-950/75 border border-white/10 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-black text-white flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  Staged Donation Records ({uploads.length})
                </span>
                <span className="font-black text-emerald-400">
                  Verified Uploaded Total: {totalUploaded > 0 ? formatINR(totalUploaded) : '₹XX,XXX'}
                </span>
              </div>

              {uploads.length === 0 ? (
                <div className="text-slate-400 py-3 text-center">
                  No Excel sheets or donation photos uploaded yet. Once uploaded, totals recalculate automatically and prepare for website display.
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {uploads.map((item) => (
                    <div key={item.id} className="rounded-xl bg-navy-900/90 border border-white/10 p-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.previewDataUrl ? (
                          <img src={item.previewDataUrl} alt={item.fileName} className="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                            <FileSpreadsheet className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">{item.donorOrLabel}</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {item.fileName} {item.rowCount ? `· ${item.rowCount} rows` : ''} · {item.uploadedAt}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-black text-amber-300">
                          {item.amount > 0 ? formatINR(item.amount) : 'Pending'}
                        </span>
                        <button
                          onClick={() => onDeleteUpload(item.id)}
                          aria-label="Remove uploaded item"
                          className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
