export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  department?: string;
  position?: string;
  points: number;
  level: number;
  role?: 'admin' | 'user';  
  created_at: string;
  updated_at: string;
}

export interface Survey {
  id: string;
  title: string;
  description?: string;
  created_by: string;
  status: 'active' | 'closed' | 'draft';
  ends_at?: string;
  created_at: string;
}

export interface SurveyQuestion {
  id: string;
  survey_id: string;
  question_text: string;
  question_type: 'multiple_choice' | 'text' | 'rating' | 'yes_no';
  options?: { value: string; label: string }[];
  order_index: number;
}

export interface SurveyResponse {
  id: string;
  survey_id: string;
  user_id: string;
  question_id: string;
  answer: any;
  created_at: string;
}

export interface Competition {
  id: string;
  title: string;
  description?: string;
  type: string;
  start_date: string;
  end_date: string;
  reward_points: number;
  status: 'upcoming' | 'active' | 'completed';
  created_by: string;
  created_at: string;
}

export interface CompetitionParticipant {
  id: string;
  competition_id: string;
  user_id: string;
  score: number;
  rank?: number;
  joined_at: string;
}

export interface Reward {
  id: string;
  title: string;
  description?: string;
  points_required: number;
  quantity_available?: number;
  image_url?: string;
  category?: string;
  is_active: boolean;
  created_at: string;
}

export interface RewardRedemption {
  id: string;
  reward_id: string;
  user_id: string;
  status: 'pending' | 'approved' | 'delivered';
  redeemed_at: string;
}

export interface Badge {
  id: string;
  name: string;
  description?: string;
  icon: string;
  criteria_type: string;
  criteria_value: number;
  created_at: string;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  earned_at: string;
}

export interface Activity {
  id: string;
  user_id: string;
  activity_type: string;
  points_earned: number;
  description: string;
  metadata?: any;
  created_at: string;
}
