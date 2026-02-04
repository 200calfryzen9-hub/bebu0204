import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAppData } from '../App';
import { CattleStatus, BreedingRecord, AuctionRecord } from '../types';
import { Syringe, Activity, ArrowLeft, Sparkles, Plus, Baby, DollarSign, Calendar, X, Trash2 } from 'lucide-react';
import { getHealthAdvice } from '../services/geminiService';
import { toJapaneseEra, getFormattedAge } from '../utils';

const CattleDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, updateCattle, deleteCattle, addVaccination, addHealthLog, updateVaccination, addBreedingRecord } = useAppData();
  const cow = data.cattle.find(c => c.id === id);

  const [activeTab, setActiveTab] = useState<'info' | 'health' | 'vaccine' | 'breeding'>('info');
  const [isEditing, setIsEditing] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);

  // Edit State
  const [editForm, setEditForm] = useState<any>(cow ? { ...cow } : {});
  
  // Breeding Form State
  const [isAddingBreeding, setIsAddingBreeding] = useState(false);
  const [breedingForm, setBreedingForm] = useState<{date: string, bull: string, expected: string}>({
      date: new Date().toISOString().split('T')[0],
      bull: '',
      expected: ''
  });

  // Sales Form State
  const [salesForm, setSalesForm] = useState<AuctionRecord>(cow?.auctionResult || { cattleId: cow?.id || '', marketDate: '', price: 0, weight: 0, buyer: '', dayAgeAtSale: 0 });

  if (!cow) return <div className="p-4">Cattle not found</div>;

  const ageDisplay = getFormattedAge(cow.birthDate, cow.status);
  const ageDays = Math.ceil(Math.abs(new Date().getTime() - new Date(cow.birthDate).getTime()) / (1000 * 60 * 60 * 24));
  
  // Handlers
  const handleSaveInfo = () => {
    const updated = { ...cow, ...editForm };
    if (updated.status === CattleStatus.SOLD) {
        updated.auctionResult = salesForm;
    }
    updateCattle(updated);
    setIsEditing(false);
  };

  const handleDelete = () => {
      if (window.confirm('本当にこの牛のデータを削除しますか？\n※この操作は取り消せません。')) {
          if (window.confirm('最終確認です。削除してよろしいですか？')) {
              deleteCattle(cow.id);
              navigate('/cattle');
          }
      }
  };

  const handleAddBreeding = () => {
    if (!breedingForm.date || !breedingForm.bull) return;
    
    addBreedingRecord({
        id: `br-${Date.now()}`,
        cattleId: cow.id,
        inseminationDate: breedingForm.date,
        bullName: breedingForm.bull,
        expectedDate: breedingForm.expected,
        result: 'pregnant' // Default status
    });
    
    setIsAddingBreeding(false);
    setBreedingForm({
        date: new Date().toISOString().split('T')[0],
        bull: '',
        expected: ''
    });
  };

  const handleBreedingDateChange = (date: string) => {
    const d = new Date(date);
    d.setDate(d.getDate() + 285); // Approx 285 days gestation
    const expected = d.toISOString().split('T')[0];
    setBreedingForm({ ...breedingForm, date, expected });
  };

  const handleVaccineToggle = (vaccineId: string, vaccineName: string) => {
    const existing = data.vaccinations.find(v => v.cattleId === cow.id && v.vaccineId === vaccineId);
    if (existing) {
        updateVaccination({
            ...existing,
            completed: !existing.completed,
            date: !existing.completed ? new Date().toISOString().split('T')[0] : existing.date
        });
    } else {
        addVaccination({
            id: `vac-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            cattleId: cow.id,
            vaccineId,
            vaccineName,
            date: new Date().toISOString().split('T')[0],
            completed: true
        });
    }
  };

  // Find offsprings
  const offsprings = data.cattle.filter(c => c.motherId === cow.tagNumber || c.motherId === cow.id);

  // Find breeding records
  const breedingRecords = data.breedingRecords
    .filter(r => r.cattleId === cow.id)
    .sort((a, b) => new Date(b.inseminationDate).getTime() - new Date(a.inseminationDate).getTime());

  const getRecentHealthLogs = () => {
    return data.healthLogs
        .filter(l => l.cattleId === cow.id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 10);
  };

  const askAi = async () => {
    setAiLoading(true);
    setAiAdvice(null);
    const recentLog = getRecentHealthLogs()[0];
    const symptoms = recentLog ? recentLog.symptoms : [];
    const temp = recentLog ? recentLog.temperature : undefined;
    const note = recentLog ? recentLog.notes : '';

    const advice = await getHealthAdvice(
        ageDays,
        cow.gender,
        symptoms,
        temp,
        note || ''
    );
    setAiAdvice(advice);
    setAiLoading(false);
  };

  return (
    <div className="pb-20 relative">
      <datalist id="bull-suggestions">
            {data.bullDictionary.map(bull => (
                <option key={bull} value={bull} />
            ))}
      </datalist>

      {/* Navbar for Detail */}
      <div className="flex items-center mb-4">
        <button onClick={() => navigate(-1)} className="mr-3 p-2 rounded-full hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
            <h2 className="text-xl font-bold text-gray-800 font-mono tracking-tight flex items-baseline">
                <span className="text-gray-400 text-sm mr-1">{cow.tagNumber.slice(0, -5)}</span>
                <span className="text-2xl text-gray-900">{cow.tagNumber.slice(-5)}</span>
            </h2>
            <p className="text-xs text-gray-500">父: {cow.fatherLineage} / 母: {cow.motherLineage}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-4 overflow-x-auto no-scrollbar">
        <button onClick={() => setActiveTab('info')} className={`flex-shrink-0 px-4 pb-2 text-sm font-medium ${activeTab === 'info' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>基本情報</button>
        <button onClick={() => setActiveTab('health')} className={`flex-shrink-0 px-4 pb-2 text-sm font-medium ${activeTab === 'health' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>健康管理</button>
        <button onClick={() => setActiveTab('vaccine')} className={`flex-shrink-0 px-4 pb-2 text-sm font-medium ${activeTab === 'vaccine' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>ワクチン</button>
        {(cow.status === CattleStatus.BREEDING || offsprings.length > 0) && (
             <button onClick={() => setActiveTab('breeding')} className={`flex-shrink-0 px-4 pb-2 text-sm font-medium ${activeTab === 'breeding' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>繁殖・産子</button>
        )}
      </div>

      {/* Content */}
      {activeTab === 'info' && (
        <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-700">個体詳細</h3>
                    <div className="flex gap-2">
                         {isEditing && (
                            <button 
                                onClick={handleDelete}
                                className="px-3 py-1 rounded text-sm bg-red-50 text-red-600 border border-red-200 flex items-center"
                            >
                                <Trash2 size={16} className="mr-1" /> 削除
                            </button>
                        )}
                        <button 
                            onClick={() => isEditing ? handleSaveInfo() : setIsEditing(true)} 
                            className={`px-3 py-1 rounded text-sm ${isEditing ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                        >
                            {isEditing ? '保存' : '編集'}
                        </button>
                    </div>
                </div>
                
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-gray-500">生年月日</p>
                            <p className="font-medium">{toJapaneseEra(cow.birthDate)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">年齢</p>
                            <p className="font-medium">{ageDisplay}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">性別</p>
                            <p className="font-medium">{cow.gender}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">母牛番号</p>
                            {isEditing ? (
                                <input className="border rounded px-1 w-full" value={editForm.motherId || ''} onChange={e => setEditForm({...editForm, motherId: e.target.value})} />
                            ) : (
                                <p className="font-medium font-mono">{cow.motherId || '-'}</p>
                            )}
                        </div>
                         <div>
                            <p className="text-xs text-gray-500">父牛血統</p>
                            {isEditing ? (
                                <input className="border rounded px-1 w-full" list="bull-suggestions" value={editForm.fatherLineage} onChange={e => setEditForm({...editForm, fatherLineage: e.target.value})} />
                            ) : (
                                <p className="font-medium">{cow.fatherLineage}</p>
                            )}
                        </div>
                         <div>
                            <p className="text-xs text-gray-500">母牛血統</p>
                            {isEditing ? (
                                <input className="border rounded px-1 w-full" list="bull-suggestions" value={editForm.motherLineage} onChange={e => setEditForm({...editForm, motherLineage: e.target.value})} />
                            ) : (
                                <p className="font-medium">{cow.motherLineage}</p>
                            )}
                        </div>
                         <div>
                            <p className="text-xs text-gray-500">出荷予定月 (セリ月)</p>
                            {isEditing ? (
                                <input type="month" className="border rounded px-1 w-full" value={editForm.marketTargetDate || ''} onChange={e => setEditForm({...editForm, marketTargetDate: e.target.value})} />
                            ) : (
                                <p className="font-medium">{cow.marketTargetDate ? cow.marketTargetDate.replace('-','年') + '月' : '-'}</p>
                            )}
                        </div>
                    </div>

                    <div className="border-t pt-3">
                         <p className="text-xs text-gray-500 mb-1">ステータス</p>
                         {isEditing ? (
                             <select className="border rounded p-1 w-full" value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})}>
                                {Object.values(CattleStatus).map(s => <option key={s} value={s}>{s}</option>)}
                             </select>
                         ) : (
                             <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-sm">{cow.status}</span>
                         )}
                    </div>
                </div>
            </div>
            
            {/* Sales Record Form */}
            {(cow.status === CattleStatus.SOLD || isEditing && editForm.status === CattleStatus.SOLD) && (
                <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                    <h3 className="font-bold text-green-800 mb-3 flex items-center">
                        <DollarSign className="w-5 h-5 mr-1" />
                        出荷・販売成績
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <p className="text-xs text-green-700 mb-1">取引価格 (円)</p>
                             {isEditing ? (
                                 <input type="number" className="w-full p-2 rounded border" value={salesForm.price} onChange={e => setSalesForm({...salesForm, price: Number(e.target.value)})} />
                             ) : (
                                 <p className="font-bold text-lg">¥{cow.auctionResult?.price?.toLocaleString() || '-'}</p>
                             )}
                        </div>
                        <div>
                             <p className="text-xs text-green-700 mb-1">体重 (kg)</p>
                             {isEditing ? (
                                 <input type="number" className="w-full p-2 rounded border" value={salesForm.weight} onChange={e => setSalesForm({...salesForm, weight: Number(e.target.value)})} />
                             ) : (
                                 <p className="font-bold text-lg">{cow.auctionResult?.weight || '-'} kg</p>
                             )}
                        </div>
                        <div>
                             <p className="text-xs text-green-700 mb-1">購買者</p>
                             {isEditing ? (
                                 <input type="text" className="w-full p-2 rounded border" value={salesForm.buyer || ''} onChange={e => setSalesForm({...salesForm, buyer: e.target.value})} />
                             ) : (
                                 <p className="font-medium">{cow.auctionResult?.buyer || '-'}</p>
                             )}
                        </div>
                        <div>
                             <p className="text-xs text-green-700 mb-1">出荷時日齢</p>
                             {isEditing ? (
                                 <input type="number" className="w-full p-2 rounded border" value={salesForm.dayAgeAtSale || ''} onChange={e => setSalesForm({...salesForm, dayAgeAtSale: Number(e.target.value)})} />
                             ) : (
                                 <p className="font-medium">{cow.auctionResult?.dayAgeAtSale || ageDays} 日</p>
                             )}
                        </div>
                    </div>
                </div>
            )}
        </div>
      )}
      
      {/* Breeding Tab */}
      {activeTab === 'breeding' && (
        <div className="space-y-4">
             {/* Breeding Add Form Modal */}
            {isAddingBreeding && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-5 w-full max-w-sm shadow-xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-lg text-gray-800">種付け記録追加</h3>
                            <button onClick={() => setIsAddingBreeding(false)} className="text-gray-400">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs text-gray-500 font-bold">種付け日</label>
                                <input 
                                    type="date" 
                                    className="w-full border rounded p-2"
                                    value={breedingForm.date}
                                    onChange={e => handleBreedingDateChange(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 font-bold">種牛名 / 凍結精液名</label>
                                <input 
                                    type="text" 
                                    list="bull-suggestions"
                                    className="w-full border rounded p-2"
                                    placeholder="例: 福之姫"
                                    value={breedingForm.bull}
                                    onChange={e => setBreedingForm({...breedingForm, bull: e.target.value})}
                                />
                                <p className="text-xs text-gray-400 mt-1">※候補から選択可</p>
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 font-bold">分娩予定日 (自動計算)</label>
                                <input 
                                    type="date" 
                                    className="w-full border rounded p-2 bg-gray-50"
                                    value={breedingForm.expected}
                                    readOnly
                                />
                            </div>
                            <button 
                                onClick={handleAddBreeding}
                                className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg mt-2"
                            >
                                保存する
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 1. Offspring Performance */}
            <div className="bg-white p-4 rounded-xl shadow-sm">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center">
                    <Baby className="w-5 h-5 mr-2 text-pink-500" />
                    産子成績 (母牛成績)
                </h3>
                {offsprings.length === 0 ? (
                    <p className="text-sm text-gray-400">登録された産子はいません。</p>
                ) : (
                    <div className="space-y-3">
                        {offsprings.map(child => (
                            <Link to={`/cattle/${child.id}`} key={child.id} className="block border border-gray-100 rounded-lg p-3 hover:bg-gray-50">
                                <div className="flex justify-between">
                                    <span className="font-mono font-bold text-gray-800">
                                        <span className="text-gray-400 text-xs font-normal">{child.tagNumber.slice(0, -5)}</span>
                                        <span className="text-lg">{child.tagNumber.slice(-5)}</span>
                                    </span>
                                    <span className="text-xs text-gray-500">{toJapaneseEra(child.birthDate)}生</span>
                                </div>
                                <div className="mt-2 text-sm flex justify-between items-center">
                                    {child.status === CattleStatus.SOLD ? (
                                        <>
                                            <span className="text-green-600 font-bold">出荷済</span>
                                            <span>
                                                {child.auctionResult?.weight}kg / ¥{child.auctionResult?.price?.toLocaleString()}
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-blue-500">{child.status}</span>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* 2. Breeding History */}
            <div className="bg-white p-4 rounded-xl shadow-sm">
                 <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-gray-700 flex items-center">
                        <Calendar className="w-5 h-5 mr-2 text-blue-500" />
                        種付け記録
                    </h3>
                    <button 
                        onClick={() => setIsAddingBreeding(true)} 
                        className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full font-bold hover:bg-blue-100 flex items-center"
                    >
                        <Plus size={14} className="mr-1" />
                        記録追加
                    </button>
                </div>
                
                {breedingRecords.length === 0 ? (
                    <div className="text-sm text-gray-500 text-center py-4 bg-gray-50 rounded-lg">
                        種付けデータはまだありません
                    </div>
                ) : (
                    <div className="space-y-2">
                        {breedingRecords.map(record => (
                            <div key={record.id} className="border border-gray-100 p-3 rounded-lg">
                                <div className="flex justify-between mb-1">
                                    <span className="font-bold text-gray-800">{toJapaneseEra(record.inseminationDate)} 種付</span>
                                    <span className="text-blue-600 font-bold">{record.bullName}</span>
                                </div>
                                <div className="text-xs text-gray-500 flex justify-between">
                                    <span>予定日: {toJapaneseEra(record.expectedDate || '')}</span>
                                    <span>{record.result}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
      )}

      {activeTab === 'vaccine' && (
        <div className="space-y-3">
             <div className="bg-white p-4 rounded-xl shadow-sm">
                <h3 className="font-bold text-gray-700 mb-4 flex items-center">
                    <Syringe className="w-5 h-5 mr-2 text-purple-500" />
                    ワクチン接種チェックリスト
                </h3>
                <div className="space-y-2">
                    {data.vaccineTypes.map(vType => {
                        const record = data.vaccinations.find(v => v.cattleId === cow.id && v.vaccineId === vType.id);
                        const isDone = record?.completed;
                        const recommendedDate = new Date(new Date(cow.birthDate).getTime() + (vType.recommendedDay || 0) * 86400000);

                        return (
                            <div key={vType.id} className="flex items-center justify-between p-3 border rounded-lg">
                                <div>
                                    <p className={`font-bold ${isDone ? 'text-gray-400 line-through' : 'text-gray-800'}`}>{vType.name}</p>
                                    <p className="text-xs text-gray-500">目安: {vType.recommendedDay}日齢頃 ({toJapaneseEra(recommendedDate.toISOString())})</p>
                                </div>
                                <input 
                                    type="checkbox" 
                                    className="w-6 h-6 text-blue-600 rounded focus:ring-blue-500"
                                    checked={!!isDone}
                                    onChange={() => handleVaccineToggle(vType.id, vType.name)}
                                />
                            </div>
                        );
                    })}
                </div>
             </div>
        </div>
      )}

      {activeTab === 'health' && (
        <div className="space-y-4">
             {/* AI Advisor Card */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl shadow-sm border border-blue-100">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-bold text-indigo-900 flex items-center">
                            <Sparkles className="w-4 h-4 mr-1 text-indigo-600" />
                            AI獣医アドバイス
                        </h3>
                        <p className="text-xs text-indigo-700 mt-1">直近の健康記録からAIが分析します</p>
                    </div>
                    <button 
                        onClick={askAi}
                        disabled={aiLoading}
                        className="bg-indigo-600 text-white text-xs px-3 py-1.5 rounded-full shadow hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {aiLoading ? '分析中...' : '分析する'}
                    </button>
                </div>
                {aiAdvice && (
                    <div className="mt-3 p-3 bg-white rounded-lg text-sm text-gray-800 border border-indigo-100 leading-relaxed">
                        {aiAdvice}
                    </div>
                )}
            </div>

            {/* Health History Grid (Last 10 days) */}
            <div className="bg-white p-4 rounded-xl shadow-sm overflow-hidden">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-green-500" />
                    健康履歴 (直近10件)
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th className="px-3 py-2">日付</th>
                                <th className="px-3 py-2">状態</th>
                                <th className="px-3 py-2">体温</th>
                                <th className="px-3 py-2">症状</th>
                            </tr>
                        </thead>
                        <tbody>
                            {getRecentHealthLogs().map(log => (
                                <tr key={log.id} className="border-b">
                                    <td className="px-3 py-2 font-medium">{log.date.slice(5).replace('-','/')}</td>
                                    <td className="px-3 py-2">
                                        <span className={`px-2 py-0.5 rounded text-xs ${log.status === '健康' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {log.status}
                                        </span>
                                    </td>
                                    <td className="px-3 py-2">{log.temperature ? `${log.temperature}℃` : '-'}</td>
                                    <td className="px-3 py-2 truncate max-w-[100px]">{log.symptoms.join(', ')}</td>
                                </tr>
                            ))}
                            {getRecentHealthLogs().length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-3 py-4 text-center text-gray-400">記録がありません</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default CattleDetail;