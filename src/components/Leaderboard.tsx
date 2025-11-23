import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Profile } from '../types/database';
import { TrendingUp, Crown, Medal, Award } from 'lucide-react';

export function Leaderboard() {
  const [topUsers, setTopUsers] = useState<Profile[]>([]);
  const [timeRange, setTimeRange] = useState<'all' | 'month' | 'week'>('all');

  useEffect(() => {
    fetchLeaderboard();
  }, [timeRange]);

  const fetchLeaderboard = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('points', { ascending: false })
      .limit(50);

    if (data) setTopUsers(data);
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-orange-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-7 h-7 text-blue-600" />
            Global Leaderboard
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setTimeRange('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              All Time
            </button>
            <button
              onClick={() => setTimeRange('month')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === 'month'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              This Month
            </button>
            <button
              onClick={() => setTimeRange('week')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === 'week'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              This Week
            </button>
          </div>
        </div>
      </div>

      {topUsers.length > 3 && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="order-2 lg:order-1">
            <div className="bg-white rounded-xl p-6 border-2 border-gray-300 text-center">
              <div className="flex justify-center mb-3">
                <Medal className="w-10 h-10 text-gray-400" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">2nd</div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white font-bold text-xl mx-auto mb-3">
                {topUsers[1]?.full_name.charAt(0).toUpperCase()}
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{topUsers[1]?.full_name}</h3>
              <p className="text-sm text-gray-500 mb-2">{topUsers[1]?.department || 'No department'}</p>
              <div className="bg-gray-100 rounded-lg py-2 px-4">
                <p className="text-2xl font-bold text-gray-900">{topUsers[1]?.points}</p>
                <p className="text-xs text-gray-600">points</p>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="bg-gradient-to-br from-yellow-100 to-orange-100 rounded-xl p-6 border-2 border-yellow-400 text-center transform lg:scale-105">
              <div className="flex justify-center mb-3">
                <Crown className="w-12 h-12 text-yellow-500" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">1st</div>
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white font-bold text-2xl mx-auto mb-3">
                {topUsers[0]?.full_name.charAt(0).toUpperCase()}
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 text-lg">{topUsers[0]?.full_name}</h3>
              <p className="text-sm text-gray-600 mb-2">{topUsers[0]?.department || 'No department'}</p>
              <div className="bg-white rounded-lg py-2 px-4">
                <p className="text-3xl font-bold text-gray-900">{topUsers[0]?.points}</p>
                <p className="text-xs text-gray-600">points</p>
              </div>
            </div>
          </div>

          <div className="order-3">
            <div className="bg-white rounded-xl p-6 border-2 border-orange-300 text-center">
              <div className="flex justify-center mb-3">
                <Medal className="w-10 h-10 text-orange-500" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">3rd</div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-xl mx-auto mb-3">
                {topUsers[2]?.full_name.charAt(0).toUpperCase()}
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{topUsers[2]?.full_name}</h3>
              <p className="text-sm text-gray-500 mb-2">{topUsers[2]?.department || 'No department'}</p>
              <div className="bg-orange-50 rounded-lg py-2 px-4">
                <p className="text-2xl font-bold text-gray-900">{topUsers[2]?.points}</p>
                <p className="text-xs text-gray-600">points</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Rank
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Level
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Points
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {topUsers.map((user, index) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {getRankIcon(index + 1)}
                      <span className="text-lg font-bold text-gray-900">#{index + 1}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-semibold">
                        {user.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.full_name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-700">{user.department || '-'}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-900">{user.level}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <span className="text-lg font-bold text-blue-600">{user.points}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
