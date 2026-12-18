import React, { useState } from 'react';
import { X, Plus, Trash2, Edit2, Check, Save, ToggleLeft, ToggleRight, Radio, RefreshCw } from 'lucide-react';

export interface SourceItem {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
}

interface SourcesManagerModalProps {
  sources: SourceItem[];
  onSaveSources: (updatedSources: SourceItem[]) => void;
  onClose: () => void;
}

export const SourcesManagerModal: React.FC<SourcesManagerModalProps> = ({
  sources,
  onSaveSources,
  onClose,
}) => {
  const [list, setList] = useState<SourceItem[]>(sources);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editUrl, setEditUrl] = useState('');

  // New source inputs
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const handleToggle = (id: string) => {
    const updated = list.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s));
    setList(updated);
    onSaveSources(updated);
  };

  const handleDelete = (id: string) => {
    const updated = list.filter((s) => s.id !== id);
    setList(updated);
    onSaveSources(updated);
  };

  const handleAdd = () => {
    if (!newName.trim() || !newUrl.trim()) return;
    const newItem: SourceItem = {
      id: `source-${Date.now()}`,
      name: newName.trim(),
      url: newUrl.trim(),
      enabled: true,
    };
    const updated = [...list, newItem];
    setList(updated);
    onSaveSources(updated);
    setNewName('');
    setNewUrl('');
  };

  const startEdit = (s: SourceItem) => {
    setEditingId(s.id);
    setEditName(s.name);
    setEditUrl(s.url);
  };

  const saveEdit = (id: string) => {
    const updated = list.map((s) => (s.id === id ? { ...s, name: editName, url: editUrl } : s));
    setList(updated);
    onSaveSources(updated);
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-emerald-500 p-0.5 shadow-md shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Radio className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-white">مدیریت و ویرایش منابع و سورس‌های سابسکریپشن</h3>
              <p className="text-xs text-slate-400">فعال‌سازی، ویرایش یا افزودن سورس‌های جدید گیت‌هاب</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Add New Source Form */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-white block">افزودن سورس جدید:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="نام سورس (مثال: کانفیگ‌های اختصاصی)"
                className="bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none"
              />
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="آدرس URL (Raw GitHub یا لینک ساب)"
                className="bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-slate-500 outline-none"
                dir="ltr"
              />
            </div>
            <button
              onClick={handleAdd}
              disabled={!newName.trim() || !newUrl.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن به لیست سورس‌ها</span>
            </button>
          </div>

          {/* Sources List */}
          <div className="space-y-2">
            <span className="text-xs text-slate-400 font-medium block">لیست سورس‌های فعال و ذخیره شده:</span>
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {list.map((s) => {
                const isEditing = editingId === s.id;
                return (
                  <div key={s.id} className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {isEditing ? (
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                        />
                        <input
                          type="url"
                          value={editUrl}
                          onChange={(e) => setEditUrl(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-mono text-white outline-none"
                          dir="ltr"
                        />
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{s.name}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${s.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                            {s.enabled ? 'فعال' : 'غیرفعال'}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 truncate max-w-sm" dir="ltr">
                          {s.url}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isEditing ? (
                        <button
                          onClick={() => saveEdit(s.id)}
                          className="p-1.5 rounded-lg bg-emerald-600 text-white text-xs inline-flex items-center gap-1"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>ذخیره</span>
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleToggle(s.id)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                            title={s.enabled ? 'غیرفعال کردن سورس' : 'فعال کردن سورس'}
                          >
                            {s.enabled ? <ToggleRight className="w-5 h-5 text-emerald-400" /> : <ToggleLeft className="w-5 h-5 text-slate-500" />}
                          </button>
                          <button
                            onClick={() => startEdit(s)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                            title="ویرایش سورس"
                          >
                            <Edit2 className="w-4 h-4 text-cyan-400" />
                          </button>
                          <button
                            onClick={() => handleDelete(s.id)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                            title="حذف سورس"
                          >
                            <Trash2 className="w-4 h-4 text-rose-400" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
