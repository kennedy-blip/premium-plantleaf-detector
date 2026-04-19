import { useState } from 'react';
import { History, Trash2, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { ScanRecord } from '../types';
import { deleteScanRecord, clearHistory, getOutbreakData } from '../services/localStorageService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  records: ScanRecord[];
  onRefresh: () => void;
  onSelectRecord: (record: ScanRecord) => void;
}

export default function HistoryPanel({ records, onRefresh, onSelectRecord }: Props) {
  const [confirmClear, setConfirmClear] = useState(false);

  const outbreak = getOutbreakData();
  const outbreakData = Object.entries(outbreak)
    .map(([name, count]) => ({ name: name.length > 16 ? name.substring(0, 16) + '…' : name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const handleDelete = (id: string) => {
    deleteScanRecord(id);
    onRefresh();
  };

  const handleClear = () => {
    if (confirmClear) {
      clearHistory();
      onRefresh();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white font-bold text-xl">Scan History</h2>
          <p className="text-gray-400 text-sm">{records.length} scans recorded locally</p>
        </div>
        {records.length > 0 && (
          <button
            onClick={handleClear}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
              confirmClear
                ? 'bg-red-500/20 border-red-500/50 text-red-300'
                : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-red-300'
            }`}
          >
            {confirmClear ? 'Confirm?' : 'Clear All'}
          </button>
        )}
      </div>

      {/* Outbreak Tracker */}
      {outbreakData.length > 0 && (
        <div className="bg-gray-800/50 rounded-xl border border-white/5 p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={14} className="text-orange-400" />
            <span className="text-white text-sm font-semibold">Disease Outbreak Tracker</span>
            <span className="text-xs text-gray-500 ml-auto">Local data only</span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={outbreakData} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 9 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#f9fafb' }}
                itemStyle={{ color: '#22c55e' }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {outbreakData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="text-gray-500 text-xs mt-2 text-center">
            🌍 Your local scan data helps track disease patterns across your farm
          </p>
        </div>
      )}

      {/* Records List */}
      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center">
            <History size={28} className="text-gray-500" />
          </div>
          <p className="text-gray-400 text-sm">No scans yet</p>
          <p className="text-gray-600 text-xs text-center">Your scan history will appear here.<br />All data is stored locally on your device.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((record) => {
            const isHealthy = record.result.severity === 'Healthy';
            const isCritical = ['Severe', 'Critical'].includes(record.result.severity);
            return (
              <div
                key={record.id}
                className="bg-gray-800/50 border border-white/5 rounded-xl overflow-hidden hover:border-green-500/20 transition-all cursor-pointer group"
                onClick={() => onSelectRecord(record)}
              >
                <div className="flex gap-3 p-3">
                  <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-700">
                    <img
                      src={record.imageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={(e) => (e.currentTarget.style.display = 'none')}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-white font-medium text-sm truncate">{record.result.plantName}</p>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(record.id); }}
                        className="text-gray-600 hover:text-red-400 transition-colors flex-shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {isHealthy ? (
                        <CheckCircle size={11} className="text-green-400" />
                      ) : (
                        <AlertTriangle size={11} className={isCritical ? 'text-red-400' : 'text-yellow-400'} />
                      )}
                      <p className={`text-xs truncate ${isHealthy ? 'text-green-400' : isCritical ? 'text-red-300' : 'text-yellow-300'}`}>
                        {record.result.diseaseName}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-gray-500 text-xs">
                        {new Date(record.timestamp).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="text-gray-600 text-xs">Vitality: {record.result.vitality}%</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-md ${
                        isHealthy ? 'bg-green-500/10 text-green-400' :
                        isCritical ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {record.result.severity}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
