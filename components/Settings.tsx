import React, { useState } from 'react';
import { useAppData } from '../App';
import { Trash2, Plus, Users } from 'lucide-react';

const Settings: React.FC = () => {
  const { data, setVaccineTypes, setBullDictionary } = useAppData();
  
  // Vaccine State
  const [newVaccineName, setNewVaccineName] = useState('');
  const [newVaccineDay, setNewVaccineDay] = useState(0);

  // Bull State
  const [newBullName, setNewBullName] = useState('');

  // Vaccine Handlers
  const addVaccineType = () => {
    if (!newVaccineName) return;
    const newType = {
        id: `v-${Date.now()}`,
        name: newVaccineName,
        recommendedDay: newVaccineDay
    };
    setVaccineTypes([...data.vaccineTypes, newType]);
    setNewVaccineName('');
    setNewVaccineDay(0);
  };

  const removeVaccineType = (id: string) => {
    setVaccineTypes(data.vaccineTypes.filter(v => v.id !== id));
  };

  // Bull Handlers
  const addBull = () => {
    if (!newBullName || data.bullDictionary.includes(newBullName)) return;
    setBullDictionary([...data.bullDictionary, newBullName]);
    setNewBullName('');
  };

  const removeBull = (name: string) => {
    setBullDictionary(data.bullDictionary.filter(b => b !== name));
  };

  return (
    <div className="space-y-8 pb-10">
      {/* 1. Vaccine Settings */}
      <div className="bg-white p-5 rounded-xl shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">ワクチン・投薬マスタ管理</h2>
        
        <div className="space-y-3 mb-6">
            {data.vaccineTypes.map(v => (
                <div key={v.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                    <div>
                        <p className="font-bold text-gray-800">{v.name}</p>
                        <p className="text-xs text-gray-500">推奨時期: 生後 {v.recommendedDay}日頃</p>
                    </div>
                    <button onClick={() => removeVaccineType(v.id)} className="text-red-400 hover:text-red-600 p-2">
                        <Trash2 size={18} />
                    </button>
                </div>
            ))}
        </div>

        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <h3 className="text-sm font-bold text-blue-800 mb-3">新規追加</h3>
            <div className="space-y-2">
                <input 
                    type="text" 
                    placeholder="薬剤・ワクチン名" 
                    className="w-full border rounded p-2 text-sm"
                    value={newVaccineName}
                    onChange={e => setNewVaccineName(e.target.value)}
                />
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 whitespace-nowrap">生後日数:</span>
                    <input 
                        type="number" 
                        className="w-20 border rounded p-2 text-sm"
                        value={newVaccineDay}
                        onChange={e => setNewVaccineDay(Number(e.target.value))}
                    />
                    <span className="text-sm text-gray-600">日</span>
                </div>
                <button 
                    onClick={addVaccineType}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1 mt-2"
                >
                    <Plus size={16} /> 追加
                </button>
            </div>
        </div>
      </div>

      {/* 2. Bull Dictionary Settings */}
      <div className="bg-white p-5 rounded-xl shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2 flex items-center">
            <Users className="w-5 h-5 mr-2" />
            種雄牛 辞書管理
        </h2>
        <p className="text-xs text-gray-500 mb-4">
            ここで登録した種雄牛は、個体登録や種付け記録時の入力候補として表示されます。
        </p>

        <div className="flex gap-2 mb-4">
             <input 
                type="text" 
                placeholder="新しい種雄牛名" 
                className="flex-1 border rounded-lg p-2 text-sm"
                value={newBullName}
                onChange={e => setNewBullName(e.target.value)}
            />
            <button 
                onClick={addBull}
                className="bg-green-600 text-white px-4 rounded-lg font-bold flex items-center"
            >
                <Plus size={18} />
            </button>
        </div>
        
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {data.bullDictionary.map(bull => (
                <div key={bull} className="flex justify-between items-center bg-gray-50 p-2.5 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">{bull}</span>
                    <button onClick={() => removeBull(bull)} className="text-gray-400 hover:text-red-500 p-1">
                        <Trash2 size={16} />
                    </button>
                </div>
            ))}
            {data.bullDictionary.length === 0 && (
                <p className="text-center text-gray-400 text-sm py-4">登録なし</p>
            )}
        </div>
      </div>

      <div className="p-4 text-center text-xs text-gray-400">
        WagyuMate v1.1.0
      </div>
    </div>
  );
};

export default Settings;