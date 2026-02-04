import React, { useMemo } from 'react';
import { useAppData } from '../App';
import { Gender, CattleStatus } from '../types';
import { AlertTriangle, TrendingUp, Calendar, ArrowRight, Baby } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toJapaneseEra } from '../utils';

const Dashboard: React.FC = () => {
  const { data } = useAppData();

  // Alerts Logic
  const alerts = useMemo(() => {
    const list: { id: string; type: 'castration' | 'auction_prep' | 'auction_date' | 'calving'; message: string; title: string, cattleId: string, tagNumber: string, urgent?: boolean }[] = [];
    const today = new Date();

    // 1. Check Cattle Lifecycle Alerts
    data.cattle.forEach(cow => {
      // Skip dead or sold cows
      if (cow.status === CattleStatus.SOLD || cow.status === CattleStatus.DECEASED) return;

      const birth = new Date(cow.birthDate);
      const diffTime = Math.abs(today.getTime() - birth.getTime());
      const ageDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Castration Alert (Male, 120-180 days)
      if (cow.gender === Gender.MALE && ageDays >= 120 && ageDays <= 180) {
        list.push({
            id: `cas-${cow.id}`,
            type: 'castration',
            title: `去勢`,
            cattleId: cow.id,
            tagNumber: cow.tagNumber,
            message: `去勢時期です (${ageDays}日齢)`
        });
      }

      // Auction Schedule Alert (Approx 7 months / 210 days)
      if (cow.status !== CattleStatus.BREEDING && !cow.marketTargetDate && ageDays >= 210) {
        list.push({
            id: `auc-set-${cow.id}`,
            type: 'auction_prep',
            title: `セリ準備`,
            cattleId: cow.id,
            tagNumber: cow.tagNumber,
            message: `セリ市場の月を決める時期です (${Math.floor(ageDays/30)}ヶ月)`
        });
      }

      // Upcoming Auction Alert
      if (cow.marketTargetDate) {
        const [y, m] = cow.marketTargetDate.split('-').map(Number);
        if (today.getFullYear() === y && today.getMonth() + 1 === m) {
             list.push({
                id: `auc-now-${cow.id}`,
                type: 'auction_date',
                title: `出荷予定`,
                cattleId: cow.id,
                tagNumber: cow.tagNumber,
                message: `今月が出荷予定月です`,
                urgent: true
            });
        }
      }
    });

    // 2. Check Breeding/Calving Alerts
    data.breedingRecords.forEach(record => {
        if (record.result !== 'delivered' && record.result !== 'failed' && record.expectedDate) {
            const expected = new Date(record.expectedDate);
            const diffTime = expected.getTime() - today.getTime();
            const daysToBirth = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            // Alert if within 30 days before due date
            if (daysToBirth <= 30 && daysToBirth >= -10) { // Include slight overdue
                const cow = data.cattle.find(c => c.id === record.cattleId);
                if (cow) {
                    list.push({
                        id: `calving-${record.id}`,
                        type: 'calving',
                        title: `分娩予定`,
                        cattleId: cow.id,
                        tagNumber: cow.tagNumber,
                        message: daysToBirth < 0 ? `予定日を超過しています (${Math.abs(daysToBirth)}日)` : `出産予定日まであと ${daysToBirth}日`,
                        urgent: daysToBirth <= 7
                    });
                }
            }
        }
    });

    return list.sort((a, b) => (a.urgent === b.urgent ? 0 : a.urgent ? -1 : 1));
  }, [data.cattle, data.breedingRecords]);

  const stats = {
    total: data.cattle.filter(c => c.status !== CattleStatus.SOLD && c.status !== CattleStatus.DECEASED).length,
    calves: data.cattle.filter(c => c.status === CattleStatus.CALF).length,
    sick: data.healthLogs.filter(l => l.date === new Date().toISOString().split('T')[0] && l.status !== '健康').length
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500">在籍頭数</p>
            <p className="text-2xl font-bold text-gray-800">{stats.total}<span className="text-sm font-normal text-gray-400">頭</span></p>
        </div>
        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500">子牛(育成)</p>
            <p className="text-2xl font-bold text-blue-600">{stats.calves}<span className="text-sm font-normal text-gray-400">頭</span></p>
        </div>
        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500">本日の不調</p>
            <p className={`text-2xl font-bold ${stats.sick > 0 ? 'text-red-500' : 'text-green-500'}`}>{stats.sick}<span className="text-sm font-normal text-gray-400">頭</span></p>
        </div>
      </div>

      {/* Alerts Section */}
      <div>
        <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
            <AlertTriangle className="w-5 h-5 text-amber-500 mr-2" />
            アラート・通知
        </h2>
        {alerts.length === 0 ? (
            <div className="bg-white p-6 rounded-xl shadow-sm text-center text-gray-400">
                通知はありません。順調です！
            </div>
        ) : (
            <div className="space-y-3">
                {alerts.map(alert => (
                    <Link key={alert.id} to={`/cattle/${alert.cattleId}`} className="block">
                        <div className={`p-4 rounded-xl shadow-sm border-l-4 flex justify-between items-center ${
                            alert.type === 'calving' ? 'bg-pink-50 border-pink-500' :
                            alert.type === 'castration' ? 'bg-orange-50 border-orange-500' :
                            alert.type === 'auction_date' ? 'bg-blue-50 border-blue-500' : 'bg-yellow-50 border-yellow-400'
                        }`}>
                            <div className="flex items-start">
                                {alert.type === 'calving' && <Baby className="w-5 h-5 text-pink-500 mr-2 mt-1" />}
                                <div>
                                    <div className="flex items-baseline mb-0.5">
                                        <span className="text-xs text-gray-500 mr-2">{alert.title}</span>
                                        <span className="font-mono flex items-baseline">
                                            <span className="text-sm text-gray-400">{alert.tagNumber.slice(0, -5)}</span>
                                            <span className="text-xl font-bold text-gray-800">{alert.tagNumber.slice(-5)}</span>
                                        </span>
                                        {alert.urgent && <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full self-center">急</span>}
                                    </div>
                                    <p className="text-sm text-gray-600">{alert.message}</p>
                                </div>
                            </div>
                            <ArrowRight className="w-5 h-5 text-gray-400" />
                        </div>
                    </Link>
                ))}
            </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-blue-600 rounded-xl shadow-lg p-5 text-white">
        <h3 className="font-bold text-lg mb-2">毎日の作業</h3>
        <p className="text-blue-100 text-sm mb-4">朝の見回り後に健康チェックを一括入力しましょう。</p>
        <Link to="/health#check" className="block w-full bg-white text-blue-600 font-bold py-3 rounded-lg text-center hover:bg-blue-50 transition">
            健康チェックを開く
        </Link>
      </div>
      
      {/* Recent Activity / Market Trend Placeholder */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <h3 className="font-bold text-gray-800 mb-2 flex items-center">
            <TrendingUp className="w-5 h-5 text-gray-600 mr-2" />
            最近の出荷成績
        </h3>
        <div className="text-sm text-gray-500">
            {data.cattle.filter(c => c.status === CattleStatus.SOLD).length > 0 ? (
                <ul className="divide-y divide-gray-100">
                    {data.cattle.filter(c => c.status === CattleStatus.SOLD).slice(0, 3).map(c => (
                        <li key={c.id} className="py-2 flex justify-between items-center">
                             <div className="flex items-baseline">
                                <span className="mr-1 text-xs">個体:</span>
                                <Link to={`/cattle/${c.id}`} className="font-mono flex items-baseline hover:bg-gray-100 px-1 rounded transition">
                                    <span className="text-xs text-gray-400">{c.tagNumber.slice(0, -5)}</span>
                                    <span className="text-base font-bold text-blue-600 underline decoration-blue-300">{c.tagNumber.slice(-5)}</span>
                                </Link>
                             </div>
                            <span className="font-medium">
                                {c.auctionResult?.price ? `¥${c.auctionResult.price.toLocaleString()}` : '価格未登録'}
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>まだ出荷記録がありません。</p>
            )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;