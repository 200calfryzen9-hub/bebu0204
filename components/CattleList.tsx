import React, { useState } from 'react';
import { useAppData } from '../App';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Gender, CattleStatus } from '../types';
import { toJapaneseEra, getFormattedAge } from '../utils';

const CattleList: React.FC = () => {
  const { data } = useAppData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<CattleStatus | 'ALL'>('ALL');

  const filteredCattle = data.cattle.filter(cow => {
    const matchesSearch = cow.tagNumber.includes(searchTerm) || (cow.motherId && cow.motherId.includes(searchTerm));
    const matchesStatus = filterStatus === 'ALL' || cow.status === filterStatus;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => new Date(b.birthDate).getTime() - new Date(a.birthDate).getTime());

  return (
    <div className="space-y-4">
      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm sticky top-0 z-10">
        <div className="relative mb-3">
            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input 
                type="text" 
                placeholder="個体番号 または 母牛番号 (下5桁など)" 
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {['ALL', CattleStatus.CALF, CattleStatus.FATTENING, CattleStatus.BREEDING, CattleStatus.SOLD].map((status) => (
                <button
                    key={status}
                    onClick={() => setFilterStatus(status as any)}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                        filterStatus === status 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-100 text-gray-600'
                    }`}
                >
                    {status === 'ALL' ? 'すべて' : status}
                </button>
            ))}
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filteredCattle.length === 0 ? (
             <div className="text-center py-10 text-gray-400">
                該当する牛がいません
             </div>
        ) : (
            filteredCattle.map(cow => {
                return (
                    <Link to={`/cattle/${cow.id}`} key={cow.id} className="block bg-white p-4 rounded-xl shadow-sm border border-gray-100 active:bg-gray-50 transition">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h3 className="font-bold text-lg text-gray-800 flex items-center font-mono tracking-tight">
                                    <span className="text-gray-400 text-sm font-normal mr-0.5">{cow.tagNumber.length > 5 ? cow.tagNumber.slice(0, -5) : ''}</span>
                                    <span className="text-xl text-gray-900">{cow.tagNumber.slice(-5)}</span>
                                    <span className={`ml-2 text-xs px-2 py-0.5 rounded font-sans ${
                                        cow.gender === Gender.FEMALE ? 'bg-pink-100 text-pink-600' : 
                                        cow.gender === Gender.MALE ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                                    }`}>
                                        {cow.gender}
                                    </span>
                                </h3>
                                <p className="text-xs text-gray-500 mt-1">
                                    父: {cow.fatherLineage} / 母: {cow.motherLineage}
                                </p>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-md font-medium ${
                                cow.status === CattleStatus.DECEASED ? 'bg-red-100 text-red-600' :
                                cow.status === CattleStatus.SOLD ? 'bg-green-100 text-green-600' : 'bg-blue-50 text-blue-600'
                            }`}>
                                {cow.status}
                            </span>
                        </div>
                        <div className="flex justify-between items-end mt-2">
                            <div className="text-sm text-gray-600">
                                <span className="mr-3">{toJapaneseEra(cow.birthDate)}生</span>
                                <span className="font-bold text-gray-800">{getFormattedAge(cow.birthDate, cow.status)}</span>
                            </div>
                        </div>
                    </Link>
                );
            })
        )}
      </div>
    </div>
  );
};

export default CattleList;