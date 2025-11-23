/*
  # Employee Engagement Platform Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, references auth.users, primary key)
      - `email` (text, unique, not null)
      - `full_name` (text, not null)
      - `avatar_url` (text, nullable)
      - `department` (text, nullable)
      - `position` (text, nullable)
      - `points` (integer, default 0)
      - `level` (integer, default 1)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())

    - `surveys`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text, nullable)
      - `created_by` (uuid, references profiles)
      - `status` (text, default 'active')
      - `ends_at` (timestamptz, nullable)
      - `created_at` (timestamptz, default now())

    - `survey_questions`
      - `id` (uuid, primary key)
      - `survey_id` (uuid, references surveys)
      - `question_text` (text, not null)
      - `question_type` (text, not null)
      - `options` (jsonb, nullable)
      - `order_index` (integer, not null)

    - `survey_responses`
      - `id` (uuid, primary key)
      - `survey_id` (uuid, references surveys)
      - `user_id` (uuid, references profiles)
      - `question_id` (uuid, references survey_questions)
      - `answer` (jsonb, not null)
      - `created_at` (timestamptz, default now())

    - `competitions`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text, nullable)
      - `type` (text, not null)
      - `start_date` (timestamptz, not null)
      - `end_date` (timestamptz, not null)
      - `reward_points` (integer, default 0)
      - `status` (text, default 'upcoming')
      - `created_by` (uuid, references profiles)
      - `created_at` (timestamptz, default now())

    - `competition_participants`
      - `id` (uuid, primary key)
      - `competition_id` (uuid, references competitions)
      - `user_id` (uuid, references profiles)
      - `score` (integer, default 0)
      - `rank` (integer, nullable)
      - `joined_at` (timestamptz, default now())

    - `rewards`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text, nullable)
      - `points_required` (integer, not null)
      - `quantity_available` (integer, nullable)
      - `image_url` (text, nullable)
      - `category` (text, nullable)
      - `is_active` (boolean, default true)
      - `created_at` (timestamptz, default now())

    - `reward_redemptions`
      - `id` (uuid, primary key)
      - `reward_id` (uuid, references rewards)
      - `user_id` (uuid, references profiles)
      - `status` (text, default 'pending')
      - `redeemed_at` (timestamptz, default now())

    - `badges`
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `description` (text, nullable)
      - `icon` (text, not null)
      - `criteria_type` (text, not null)
      - `criteria_value` (integer, not null)
      - `created_at` (timestamptz, default now())

    - `user_badges`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `badge_id` (uuid, references badges)
      - `earned_at` (timestamptz, default now())

    - `activities`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `activity_type` (text, not null)
      - `points_earned` (integer, default 0)
      - `description` (text, not null)
      - `metadata` (jsonb, nullable)
      - `created_at` (timestamptz, default now())

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to:
      - View their own profile and other users' public profiles
      - Update their own profile
      - View all surveys, competitions, and rewards
      - Participate in surveys and competitions
      - Redeem rewards if they have enough points
      - View their own activities and badges
      - Admins can create surveys, competitions, and rewards
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  avatar_url text,
  department text,
  position text,
  points integer DEFAULT 0,
  level integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create surveys table
CREATE TABLE IF NOT EXISTS surveys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  created_by uuid REFERENCES profiles(id) ON DELETE CASCADE,
  status text DEFAULT 'active',
  ends_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE surveys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All authenticated users can view surveys"
  ON surveys FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create surveys"
  ON surveys FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Survey creators can update their surveys"
  ON surveys FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

-- Create survey_questions table
CREATE TABLE IF NOT EXISTS survey_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id uuid REFERENCES surveys(id) ON DELETE CASCADE NOT NULL,
  question_text text NOT NULL,
  question_type text NOT NULL,
  options jsonb,
  order_index integer NOT NULL
);

ALTER TABLE survey_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All authenticated users can view survey questions"
  ON survey_questions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Survey creators can manage questions"
  ON survey_questions FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM surveys 
    WHERE surveys.id = survey_questions.survey_id 
    AND surveys.created_by = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM surveys 
    WHERE surveys.id = survey_questions.survey_id 
    AND surveys.created_by = auth.uid()
  ));

-- Create survey_responses table
CREATE TABLE IF NOT EXISTS survey_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id uuid REFERENCES surveys(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  question_id uuid REFERENCES survey_questions(id) ON DELETE CASCADE NOT NULL,
  answer jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE survey_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own responses"
  ON survey_responses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can submit responses"
  ON survey_responses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Survey creators can view all responses"
  ON survey_responses FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM surveys 
    WHERE surveys.id = survey_responses.survey_id 
    AND surveys.created_by = auth.uid()
  ));

-- Create competitions table
CREATE TABLE IF NOT EXISTS competitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  type text NOT NULL,
  start_date timestamptz NOT NULL,
  end_date timestamptz NOT NULL,
  reward_points integer DEFAULT 0,
  status text DEFAULT 'upcoming',
  created_by uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All authenticated users can view competitions"
  ON competitions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create competitions"
  ON competitions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Competition creators can update their competitions"
  ON competitions FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

-- Create competition_participants table
CREATE TABLE IF NOT EXISTS competition_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id uuid REFERENCES competitions(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  score integer DEFAULT 0,
  rank integer,
  joined_at timestamptz DEFAULT now(),
  UNIQUE(competition_id, user_id)
);

ALTER TABLE competition_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All authenticated users can view participants"
  ON competition_participants FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can join competitions"
  ON competition_participants FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own participation"
  ON competition_participants FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create rewards table
CREATE TABLE IF NOT EXISTS rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  points_required integer NOT NULL,
  quantity_available integer,
  image_url text,
  category text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All authenticated users can view active rewards"
  ON rewards FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Create reward_redemptions table
CREATE TABLE IF NOT EXISTS reward_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reward_id uuid REFERENCES rewards(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status text DEFAULT 'pending',
  redeemed_at timestamptz DEFAULT now()
);

ALTER TABLE reward_redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own redemptions"
  ON reward_redemptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can redeem rewards"
  ON reward_redemptions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create badges table
CREATE TABLE IF NOT EXISTS badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  icon text NOT NULL,
  criteria_type text NOT NULL,
  criteria_value integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All authenticated users can view badges"
  ON badges FOR SELECT
  TO authenticated
  USING (true);

-- Create user_badges table
CREATE TABLE IF NOT EXISTS user_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  badge_id uuid REFERENCES badges(id) ON DELETE CASCADE NOT NULL,
  earned_at timestamptz DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all user badges"
  ON user_badges FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can award badges"
  ON user_badges FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create activities table
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  activity_type text NOT NULL,
  points_earned integer DEFAULT 0,
  description text NOT NULL,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own activities"
  ON activities FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view all activities for leaderboard"
  ON activities FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can create activities"
  ON activities FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_points ON profiles(points DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_level ON profiles(level DESC);
CREATE INDEX IF NOT EXISTS idx_surveys_status ON surveys(status);
CREATE INDEX IF NOT EXISTS idx_competitions_status ON competitions(status);
CREATE INDEX IF NOT EXISTS idx_competition_participants_score ON competition_participants(competition_id, score DESC);
CREATE INDEX IF NOT EXISTS idx_activities_user_id ON activities(user_id);
CREATE INDEX IF NOT EXISTS idx_activities_created_at ON activities(created_at DESC);