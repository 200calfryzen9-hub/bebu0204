import React, { useState } from 'react';
import { useAppData } from '../App';
import { CattleStatus, HealthStatus } from '../types';
import { useNavigate, useLocation } from 'react-router-dom';
import { Thermometer, Plus, Calendar, ChevronRight, Activity, CheckCircle, Search, ArrowLeft } from 'lucide-react';
import { toJapaneseEra } from '../utils';

const SYMPTOMS_LIST = ['咳', '鼻水', '発熱', '下痢', '肺炎疑い', '食欲不振', '足の腫れ'];

const HealthCheck: React.FC = () => {
  const { data, addHealthLog } = useAppData();
  const navigate = useNavigate();
  const location = useLocation();
  const isInputMode = location.hash === '#check';
  
  // States for Input Mode
  const [selectedCowId, setSelectedCowId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [status, setStatus] = useState<HealthStatus>(HealthStatus.HEALTHY);
  const [temperature, setTemperature] = useState<string>('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [note, setNote] = useState('');

  // 1. History View (Default)
  if (!isInputMode) {
      const sortedLogs = [...data.healthLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      return (
          <div className="space-y-6">
              <div className="bg-blue-600 rounded-xl p-6 text-white shadow-lg">
                  <h2 className="text-xl font-bold mb-2">健康管理</h2>
                  <p className="text-blue-100 text-sm mb-4">毎日の観察記録をここから入力・確認できます。</p>
                  <button 
                    onClick={() => navigate('/health#check')}
                    className="w-full bg-white text-blue-600 font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-50 transition"
                  >
                      <Plus size={20} /> 今日の検温・観察を入力
                  </button>
              </div>

              <div>
                  <h3 className="font-bold text-gray-800 mb-3 flex items-center">
                      <Activity className="w-5 h-5 text-green-500 mr-2" />
                      最近の健康記録
                  </h3>
                  {sortedLogs.length === 0 ? (
                      <div className="text-center py-8 text-gray-400 bg-white rounded-xl border border-gray-100">
                          まだ記録がありません
                      </div>
                  ) : (
                      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                          <ul className="divide-y divide-gray-100">
                              {sortedLogs.map(log => {
                                  const cow = data.cattle.find(c => c.id === log.cattleId);
                                  return (
                                      <li key={log.id} className="p-4 hover:bg-gray-50">
                                          <div className="flex justify-between items-start mb-1">
                                              <div>
                                                  <span className="font-mono font-bold text-gray-800 mr-2 flex items-baseline">
                                                      {cow ? (
                                                          <>
                                                              <span className="text-gray-400 text-xs font-normal">{cow.tagNumber.slice(0, -5)}</span>
                                                              <span className="text-base">{cow.tagNumber.slice(-5)}</span>
                                                          </>
                                                      ) : '不明な牛'}
                                                  </span>
                                                  <span className="text-xs text-gray-500">
                                                      {toJapaneseEra(log.date)}
                                                  </span>
                                              </div>
                                              <span className={`text-xs px-2 py-1 rounded font-bold ${
                                                  log.status === HealthStatus.HEALTHY ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                              }`}>
                                                  {log.status}
                                              </span>
                                          </div>
                                          <div className="text-sm text-gray-600 flex flex-wrap gap-2">
                                              {log.temperature && <span>🌡️ {log.temperature}℃</span>}
                                              {log.symptoms.length > 0 && (
                                                  <span className="text-red-500">症状: {log.symptoms.join(', ')}</span>
                                              )}
                                              {!log.temperature && log.symptoms.length === 0 && log.notes && (
                                                  <span className="text-gray-400">📝 {log.notes}</span>
                                              )}
                                          </div>
                                      </li>
                                  );
                              })}
                          </ul>
                      </div>
                  )}
              </div>
          </div>
      );
  }

  // 2. Selection View (If no cow selected)
  if (!selectedCowId) {
      const activeCattle = data.cattle.filter(c => 
        (c.status === CattleStatus.CALF || c.status === CattleStatus.FATTENING || c.status === CattleStatus.BREEDING) &&
        (c.tagNumber.includes(searchTerm))
      ).sort((a, b) => new Date(b.birthDate).getTime() - new Date(a.birthDate).getTime());

      const today = new Date().toISOString().split('T')[0];
      const checkedTodayIds = data.healthLogs
        .filter(l => l.date === today)
        .map(l => l.cattleId);

      return (
        <div className="h-[calc(100vh-140px)] flex flex-col">
            <div className="flex items-center mb-4">
                <button onClick={() => navigate('/health')} className="mr-3 p-2 rounded-full hover:bg-gray-100">
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
                <h2 className="text-lg font-bold text-gray-800">検温・観察対象を選択</h2>
            </div>
            
            <div className="relative mb-4">
                <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <input 
                    type="text" 
                    placeholder="番号で検索..." 
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pb-20">
                {activeCattle.map(cow => {
                    const isChecked = checkedTodayIds.includes(cow.id);
                    return (
                        <button 
                            key={cow.id}
                            onClick={() => {
                                setSelectedCowId(cow.id);
                                setStatus(HealthStatus.HEALTHY); // Reset defaults
                                setTemperature('');
                                setSelectedSymptoms([]);
                                setNote('');
                            }}
                            className={`w-full text-left p-4 rounded-xl border flex justify-between items-center transition-all ${
                                isChecked 
                                ? 'bg-green-50 border-green-200' 
                                : 'bg-white border-gray-100 shadow-sm hover:border-blue-300'
                            }`}
                        >
                            <div>
                                <div className="flex items-baseline">
                                    <span className="text-xs text-gray-400 font-mono mr-1">{cow.tagNumber.slice(0, -5)}</span>
                                    <span className="text-xl font-bold text-gray-800 font-mono">{cow.tagNumber.slice(-5)}</span>
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                    {cow.status} / {cow.gender}
                                </div>
                            </div>
                            {isChecked ? (
                                <div className="flex items-center text-green-600 text-xs font-bold bg-white px-2 py-1 rounded-full border border-green-100">
                                    <CheckCircle size={14} className="mr-1" /> 完了
                                </div>
                            ) : (
                                <ChevronRight className="text-gray-300" />
                            )}
                        </button>
                    )
                })}
            </div>
        </div>
      );
  }

  // 3. Input View (Cow Selected)
  const currentCow = data.cattle.find(c => c.id === selectedCowId);
  if (!currentCow) return null;

  const handleSave = () => {
    addHealthLog({
        id: Date.now().toString(),
        cattleId: currentCow.id,
        date: new Date().toISOString().split('T')[0],
        status,
        temperature: temperature ? parseFloat(temperature) : undefined,
        symptoms: selectedSymptoms,
        notes: note
    });
    // Return to selection list
    setSelectedCowId(null);
  };

  const toggleSymptom = (symptom: string) => {
    if (selectedSymptoms.includes(symptom)) {
        setSelectedSymptoms(prev => prev.filter(s => s !== symptom));
    } else {
        setSelectedSymptoms(prev => [...prev, symptom]);
        setStatus(HealthStatus.SICK);
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col">
        <div className="flex items-center mb-4">
            <button onClick={() => setSelectedCowId(null)} className="mr-3 p-2 rounded-full hover:bg-gray-100">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
                 <span className="text-gray-400 text-sm font-mono">{currentCow.tagNumber.slice(0, -5)}</span>
                 <span className="text-xl font-bold text-gray-800 font-mono">{currentCow.tagNumber.slice(-5)}</span>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto px-1">
            <div className="space-y-6">
                {/* Status Toggle */}
                <div className="flex gap-2">
                    <button 
                        onClick={() => setStatus(HealthStatus.HEALTHY)}
                        className={`flex-1 py-3 rounded-xl border-2 font-bold transition-colors ${
                            status === HealthStatus.HEALTHY ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-400'
                        }`}
                    >
                        健康
                    </button>
                    <button 
                        onClick={() => setStatus(HealthStatus.SICK)}
                        className={`flex-1 py-3 rounded-xl border-2 font-bold transition-colors ${
                            status === HealthStatus.SICK ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 text-gray-400'
                        }`}
                    >
                        不調
                    </button>
                </div>

                {/* Temperature */}
                <div className="relative">
                    <Thermometer className="absolute left-3 top-3 text-gray-400" />
                    <input 
                        type="number" 
                        step="0.1"
                        placeholder="体温 (例: 38.5)" 
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-lg"
                        value={temperature}
                        onChange={(e) => setTemperature(e.target.value)}
                    />
                </div>

                {/* Symptoms */}
                <div>
                    <p className="text-sm font-bold text-gray-700 mb-2">症状・状態 (複数選択可)</p>
                    <div className="grid grid-cols-2 gap-2">
                        {SYMPTOMS_LIST.map(sym => (
                            <button
                                key={sym}
                                onClick={() => toggleSymptom(sym)}
                                className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${
                                    selectedSymptoms.includes(sym) 
                                    ? 'bg-red-500 text-white border-red-600' 
                                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                {sym}
                            </button>
                        ))}
                    </div>
                </div>

                <textarea
                    placeholder="特記事項メモ..."
                    className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                />
            </div>
        </div>

        <div className="pt-4 mt-auto">
            <button 
                onClick={handleSave}
                className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-blue-700 active:scale-95 transition-transform"
            >
                保存して一覧に戻る
            </button>
        </div>
    </div>
  );
};

export default HealthCheck;