import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Competition, CompetitionParticipant } from '../types/database';
import { Trophy, Users, Calendar, Award, Plus, Target } from 'lucide-react';

export function Competitions() {
  const { profile } = useAuth();
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [selectedCompetition, setSelectedCompetition] = useState<Competition | null>(null);
  const [participants, setParticipants] = useState<(CompetitionParticipant & { profile: any })[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchCompetitions();
  }, []);

  const fetchCompetitions = async () => {
    const { data } = await supabase
      .from('competitions')
      .select('*')
      .in('status', ['active', 'upcoming'])
      .order('start_date', { ascending: false });

    if (data) setCompetitions(data);
  };

  const fetchParticipants = async (competitionId: string) => {
    const { data } = await supabase
      .from('competition_participants')
      .select('*, profiles(*)')
      .eq('competition_id', competitionId)
      .order('score', { ascending: false })
      .limit(20);

    if (data) {
      const participantsWithProfiles = data.map((p: any, index) => ({
        ...p,
        profile: p.profiles,
        rank: index + 1,
      }));
      setParticipants(participantsWithProfiles);
    }
  };

  const handleJoinCompetition = async (competition: Competition) => {
    if (!profile) return;

    const { data: existing } = await supabase
        .from('competition_participants')
        .select('id')
        .eq('competition_id', competition.id)
        .eq('user_id', profile.id)
        .single();

    if (existing) {
        alert("You have already joined this competition!");
        return;
    }

    const { error } = await supabase.from('competition_participants').insert({
      competition_id: competition.id,
      user_id: profile.id,
      score: 0,
    });

    if (!error) {
      await supabase.from('activities').insert({
        user_id: profile.id,
        activity_type: 'competition_joined',
        points_earned: 10,
        description: `Joined competition: ${competition.title}`,
      });

      await supabase
        .from('profiles')
        .update({ points: (profile.points || 0) + 10 })
        .eq('id', profile.id);

      alert('Successfully joined! You earned 10 points.');
      fetchCompetitions();
    }
  };

  const handleUpdateScore = async (competitionId: string) => {
    if (!profile) return;

    const input = prompt("Enter points to add to your score (e.g. 5):");
    if (!input) return;
    const pointsToAdd = parseInt(input);
    if (isNaN(pointsToAdd)) return;

    const { data: currentData } = await supabase
      .from('competition_participants')
      .select('score')
      .eq('competition_id', competitionId)
      .eq('user_id', profile.id)
      .single();

    if (!currentData) {
        alert("You must join the competition first!");
        return;
    }

    const newScore = (currentData.score || 0) + pointsToAdd;

    const { error } = await supabase
      .from('competition_participants')
      .update({ score: newScore })
      .eq('competition_id', competitionId)
      .eq('user_id', profile.id);

    if (!error) {
      await fetchParticipants(competitionId);
      alert(`Score updated! Total: ${newScore}`);
    }
  };

  const handleViewLeaderboard = async (competition: Competition) => {
    setSelectedCompetition(competition);
    await fetchParticipants(competition.id);
  };

  if (selectedCompetition) {
    return (
      <div className="p-4 lg:p-8">
        <button
          onClick={() => setSelectedCompetition(null)}
          className="text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          ← Back to Competitions
        </button>

        <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{selectedCompetition.title}</h2>
              <p className="text-gray-600 text-lg">{selectedCompetition.description}</p>
            </div>
            <div className="text-right bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
              <div className="text-xs text-blue-600 font-bold uppercase">Grand Prize</div>
              <div className="text-2xl font-bold text-blue-900">{selectedCompetition.reward_points} pts</div>
            </div>
          </div>

          <div className="mb-8 p-6 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl border border-blue-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-white rounded-full shadow-sm">
                    <Target className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                    <h4 className="font-bold text-gray-900">Update Your Progress</h4>
                    <p className="text-sm text-gray-600">Log your achievements to climb the ranks!</p>
                </div>
            </div>
            <button 
                onClick={() => handleUpdateScore(selectedCompetition.id)}
                className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 shadow-md transition-all hover:-translate-y-0.5"
            >
                + Log Points
            </button>
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-500" />
            Live Leaderboard
          </h3>

          <div className="space-y-3">
            {participants.map((participant) => (
              <div
                key={participant.id}
                className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
                  participant.rank === 1
                    ? 'bg-yellow-50 border-2 border-yellow-400 shadow-sm'
                    : participant.rank === 2
                    ? 'bg-gray-50 border-2 border-gray-300'
                    : participant.rank === 3
                    ? 'bg-orange-50 border-2 border-orange-300'
                    : 'bg-white border border-gray-100'
                }`}
              >
                <div className={`text-2xl font-bold w-10 text-center ${((participant.rank ?? 99) <= 3) ? 'text-gray-800' : 'text-gray-400'}`}>
                    #{participant.rank}
                </div>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg">
                  {participant.profile?.full_name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-gray-900">{participant.profile?.full_name}</p>
                    {participant.user_id === profile?.id && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">You</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">{participant.profile?.department || 'Employee'}</p>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-gray-900">{participant.score}</div>
                  <div className="text-xs font-medium text-gray-500 uppercase">Score</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Competitions</h2>
       {profile?.role === 'admin' && (
  <button
    onClick={() => setShowCreateModal(true)}
    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
  >
    <Plus className="w-5 h-5" />
    Create Competition
  </button>
)}
      </div>

      {competitions.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {competitions.map((competition) => (
            <div key={competition.id} className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all">
              <div className="flex items-start gap-4 mb-4">
                <div className="p-3 bg-gradient-to-br from-orange-100 to-red-100 rounded-lg">
                  <Trophy className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 text-lg">{competition.title}</h3>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        competition.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {competition.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{competition.description}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(competition.start_date).toLocaleDateString()} - {new Date(competition.end_date).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Award className="w-4 h-4" />
                      {competition.reward_points} pts reward
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleViewLeaderboard(competition)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                >
                  <Users className="w-4 h-4" />
                  View Leaderboard
                </button>
                <button
                  onClick={() => handleJoinCompetition(competition)}
                  className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Join Now
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Active Competitions</h3>
          <p className="text-gray-600">Check back later or create your own competition!</p>
        </div>
      )}

      {profile?.role === 'admin' && showCreateModal && (
    <CreateCompetitionModal 
        onClose={() => setShowCreateModal(false)} 
        onCreated={fetchCompetitions} 
    />
)}

    </div>
  );
}

function CreateCompetitionModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { profile } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('points');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [rewardPoints, setRewardPoints] = useState(100);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const { error } = await supabase.from('competitions').insert({
      title,
      description,
      type,
      start_date: startDate,
      end_date: endDate,
      reward_points: rewardPoints,
      created_by: profile.id,
      status: new Date(startDate) > new Date() ? 'upcoming' : 'active',
    });

    if (!error) {
      onCreated();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Create New Competition</h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Q4 Sales Sprint"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reward Points</label>
            <input
              type="number"
              value={rewardPoints}
              onChange={(e) => setRewardPoints(parseInt(e.target.value))}
              required
              min={0}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="flex gap-3 pt-4 border-t border-gray-100 mt-6">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 font-medium transition-colors"
            >
              Create Competition
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}