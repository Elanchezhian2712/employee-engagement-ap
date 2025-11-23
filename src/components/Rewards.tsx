import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Reward, RewardRedemption } from '../types/database';
import { Gift, ShoppingBag, Check, Clock } from 'lucide-react';

export function Rewards() {
  const { profile } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<(RewardRedemption & { reward: Reward })[]>([]);
  const [activeTab, setActiveTab] = useState<'available' | 'redeemed'>('available');

  useEffect(() => {
    fetchRewards();
    fetchRedemptions();
  }, [profile?.id]);

  const fetchRewards = async () => {
    const { data } = await supabase
      .from('rewards')
      .select('*')
      .eq('is_active', true)
      .order('points_required');

    if (data) setRewards(data);
  };

  const fetchRedemptions = async () => {
    if (!profile?.id) return;

    const { data } = await supabase
      .from('reward_redemptions')
      .select('*, rewards(*)')
      .eq('user_id', profile.id)
      .order('redeemed_at', { ascending: false });

    if (data) {
      const redemptionsWithRewards = data.map((r: any) => ({
        ...r,
        reward: r.rewards,
      }));
      setRedemptions(redemptionsWithRewards);
    }
  };

  const handleRedeem = async (reward: Reward) => {
    if (!profile) return;

    if (profile.points < reward.points_required) {
      alert('You do not have enough points to redeem this reward!');
      return;
    }

    const { error } = await supabase.from('reward_redemptions').insert({
      reward_id: reward.id,
      user_id: profile.id,
      status: 'pending',
    });

    if (!error) {
      await supabase
        .from('profiles')
        .update({ points: profile.points - reward.points_required })
        .eq('id', profile.id);

      await supabase.from('activities').insert({
        user_id: profile.id,
        activity_type: 'reward_redeemed',
        points_earned: -reward.points_required,
        description: `Redeemed reward: ${reward.title}`,
      });

      alert('Reward redeemed successfully!');
      fetchRewards();
      fetchRedemptions();
    }
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Rewards Marketplace</h2>
        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Your Available Points</p>
              <p className="text-4xl font-bold mt-1">{profile?.points || 0}</p>
            </div>
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Gift className="w-8 h-8" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('available')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'available'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300'
          }`}
        >
          Available Rewards
        </button>
        <button
          onClick={() => setActiveTab('redeemed')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'redeemed'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300'
          }`}
        >
          My Redemptions
        </button>
      </div>

      {activeTab === 'available' ? (
        rewards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rewards.map((reward) => {
              const canAfford = (profile?.points || 0) >= reward.points_required;
              return (
                <div
                  key={reward.id}
                  className={`bg-white rounded-xl overflow-hidden border-2 transition-all ${
                    canAfford ? 'border-green-200 hover:border-green-400' : 'border-gray-200'
                  }`}
                >
                  <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    <ShoppingBag className="w-16 h-16 text-gray-400" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{reward.title}</h3>
                      {reward.category && (
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                          {reward.category}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{reward.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-blue-600 font-bold">
                        <Gift className="w-5 h-5" />
                        {reward.points_required} pts
                      </div>
                      <button
                        onClick={() => handleRedeem(reward)}
                        disabled={!canAfford}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                          canAfford
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        Redeem
                      </button>
                    </div>
                    {!canAfford && (
                      <p className="text-xs text-red-500 mt-2">
                        Need {reward.points_required - (profile?.points || 0)} more points
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Gift className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Rewards Available</h3>
            <p className="text-gray-600">Check back later for new rewards!</p>
          </div>
        )
      ) : (
        <div className="space-y-3">
          {redemptions.length > 0 ? (
            redemptions.map((redemption) => (
              <div key={redemption.id} className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    <ShoppingBag className="w-8 h-8 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{redemption.reward.title}</h4>
                    <p className="text-sm text-gray-600">{redemption.reward.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Redeemed on {new Date(redemption.redeemed_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 mb-2">
                      {redemption.status === 'pending' && (
                        <>
                          <Clock className="w-5 h-5 text-yellow-500" />
                          <span className="text-sm font-medium text-yellow-600">Pending</span>
                        </>
                      )}
                      {redemption.status === 'approved' && (
                        <>
                          <Check className="w-5 h-5 text-green-500" />
                          <span className="text-sm font-medium text-green-600">Approved</span>
                        </>
                      )}
                      {redemption.status === 'delivered' && (
                        <>
                          <Check className="w-5 h-5 text-blue-500" />
                          <span className="text-sm font-medium text-blue-600">Delivered</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{redemption.reward.points_required} pts</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Redemptions Yet</h3>
              <p className="text-gray-600">Start redeeming rewards with your points!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
