import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Activity, Badge as BadgeType } from '../types/database';
import { Award, Trophy, Star, TrendingUp, Calendar, Gift } from 'lucide-react';

export function Overview() {
  const { profile } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [badges, setBadges] = useState<BadgeType[]>([]);
  const [stats, setStats] = useState({
    surveysCompleted: 0,
    competitionsJoined: 0,
    rewardsRedeemed: 0,
  });

  useEffect(() => {
    fetchOverviewData();
  }, [profile?.id]);

  const fetchOverviewData = async () => {
    if (!profile?.id) return;

    const { data: activitiesData } = await supabase
      .from('activities')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(5);

    const { data: userBadgesData } = await supabase
      .from('user_badges')
      .select('badge_id, badges(*)')
      .eq('user_id', profile.id);

    const { count: surveysCount } = await supabase
      .from('survey_responses')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id);

    const { count: competitionsCount } = await supabase
      .from('competition_participants')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id);

    const { count: rewardsCount } = await supabase
      .from('reward_redemptions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id);

    if (activitiesData) setActivities(activitiesData);
    if (userBadgesData) setBadges(userBadgesData.map(ub => (ub as any).badges).filter(Boolean));

    setStats({
      surveysCompleted: surveysCount || 0,
      competitionsJoined: competitionsCount || 0,
      rewardsRedeemed: rewardsCount || 0,
    });
  };

  return (
    <div className="p-4 lg:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Star className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{profile?.points || 0}</span>
          </div>
          <p className="text-sm text-gray-600">Total Points</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{profile?.level || 1}</span>
          </div>
          <p className="text-sm text-gray-600">Current Level</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Trophy className="w-5 h-5 text-orange-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{stats.competitionsJoined}</span>
          </div>
          <p className="text-sm text-gray-600">Competitions Joined</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-pink-100 rounded-lg">
              <Gift className="w-5 h-5 text-pink-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{stats.rewardsRedeemed}</span>
          </div>
          <p className="text-sm text-gray-600">Rewards Redeemed</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" />
            Your Badges
          </h3>
          {badges.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {badges.map((badge) => (
                <div key={badge.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="text-3xl">{badge.icon}</div>
                  <div>
                    <p className="font-medium text-sm text-gray-900">{badge.name}</p>
                    <p className="text-xs text-gray-500">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Award className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">No badges earned yet</p>
              <p className="text-sm text-gray-400 mt-1">Complete activities to earn badges!</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            Recent Activities
          </h3>
          {activities.length > 0 ? (
            <div className="space-y-3">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(activity.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {activity.points_earned > 0 && (
                    <span className="text-sm font-semibold text-blue-600">
                      +{activity.points_earned} pts
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Calendar className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">No recent activities</p>
              <p className="text-sm text-gray-400 mt-1">Start participating to see your progress!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
