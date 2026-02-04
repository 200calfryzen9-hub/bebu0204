import React, { useState } from 'react';
import { useAppData } from '../App';
import { useNavigate } from 'react-router-dom';
import { Gender, CattleStatus } from '../types';
import { toIsoFromEra } from '../utils';

const AddCattle: React.FC = () => {
  const { addCattle, data } = useAppData();
  const navigate = useNavigate();

  const [tagNumber, setTagNumber] = useState('');
  const [fatherLineage, setFatherLineage] = useState('');
  const [motherLineage, setMotherLineage] = useState('');
  const [motherId, setMotherId] = useState(''); // Mother Tag Number
  const [gender, setGender] = useState<Gender>(Gender.FEMALE);
  
  // Date State
  const [era, setEra] = useState('R'); // R or H
  const [year, setYear] = useState(5);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [day, setDay] = useState(new Date().getDate());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagNumber) return;

    const birthDate = toIsoFromEra(era, year, month, day);

    addCattle({
        id: `c-${Date.now()}`,
        tagNumber,
        fatherLineage: fatherLineage || '未登録',
        motherLineage: motherLineage || '未登録',
        motherId: motherId || undefined,
        gender,
        birthDate,
        status: CattleStatus.CALF
    });
    navigate('/');
  };

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm pb-10">
        <h2 className="text-xl font-bold text-gray-800 mb-6">新規個体登録</h2>
        
        {/* Datalist for Bull Suggestions from Settings */}
        <datalist id="bull-suggestions">
            {data.bullDictionary.map(bull => (
                <option key={bull} value={bull} />
            ))}
        </datalist>

        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">個体識別番号 (10桁)</label>
                <input 
                    required
                    type="text" 
                    pattern="\d*"
                    maxLength={10}
                    placeholder="1234567890"
                    className="w-full border border-gray-300 rounded-lg p-3 font-mono text-lg"
                    value={tagNumber}
                    onChange={e => setTagNumber(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">父牛 血統名</label>
                    <input 
                        required
                        type="text"
                        list="bull-suggestions"
                        placeholder="例: 福之姫"
                        className="w-full border border-gray-300 rounded-lg p-3"
                        value={fatherLineage}
                        onChange={e => setFatherLineage(e.target.value)}
                    />
                    <p className="text-xs text-gray-400 mt-1">※候補から選択可</p>
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">性別</label>
                    <select 
                        className="w-full border border-gray-300 rounded-lg p-3"
                        value={gender}
                        onChange={e => setGender(e.target.value as Gender)}
                    >
                        <option value={Gender.FEMALE}>{Gender.FEMALE}</option>
                        <option value={Gender.MALE}>{Gender.MALE}</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">生年月日 (和暦)</label>
                <div className="flex gap-2">
                    <select className="border border-gray-300 rounded-lg p-2" value={era} onChange={e => setEra(e.target.value)}>
                        <option value="R">令和</option>
                        <option value="H">平成</option>
                    </select>
                    <input type="number" className="border border-gray-300 rounded-lg p-2 w-16" value={year} onChange={e => setYear(Number(e.target.value))} />
                    <span className="self-center">年</span>
                    <input type="number" className="border border-gray-300 rounded-lg p-2 w-14" value={month} onChange={e => setMonth(Number(e.target.value))} />
                    <span className="self-center">月</span>
                    <input type="number" className="border border-gray-300 rounded-lg p-2 w-14" value={day} onChange={e => setDay(Number(e.target.value))} />
                    <span className="self-center">日</span>
                </div>
            </div>
            
            <div className="border-t border-gray-100 pt-4">
                <h3 className="text-sm font-bold text-gray-500 mb-3">母牛情報</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">母牛 個体識別番号</label>
                        <input 
                            type="text" 
                            pattern="\d*"
                            maxLength={10}
                            placeholder="母牛の番号"
                            className="w-full border border-gray-300 rounded-lg p-3 font-mono"
                            value={motherId}
                            onChange={e => setMotherId(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">母牛 血統名</label>
                        <input 
                            required
                            type="text" 
                            list="bull-suggestions"
                            placeholder="例: 安福久"
                            className="w-full border border-gray-300 rounded-lg p-3"
                            value={motherLineage}
                            onChange={e => setMotherLineage(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="pt-4">
                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700">
                    登録する
                </button>
            </div>
        </form>
    </div>
  );
};

export default AddCattle;