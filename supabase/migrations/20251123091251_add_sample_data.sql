/*
  # Add Sample Data for Employee Engagement Platform

  1. Sample Data
    - Insert sample badges with various achievement criteria
    - Insert sample rewards with different point requirements
    - Insert sample surveys for testing
    
  2. Notes
    - This migration adds initial data to help users get started
    - Badges are designed to encourage various engagement activities
    - Rewards offer different tiers based on points
*/

-- Insert sample badges
INSERT INTO badges (name, description, icon, criteria_type, criteria_value) VALUES
  ('First Steps', 'Complete your first survey', '🎯', 'surveys_completed', 1),
  ('Survey Champion', 'Complete 10 surveys', '📋', 'surveys_completed', 10),
  ('Competitor', 'Join your first competition', '🏃', 'competitions_joined', 1),
  ('Competition Master', 'Win 5 competitions', '🏆', 'competitions_won', 5),
  ('Point Collector', 'Earn 1000 points', '⭐', 'total_points', 1000),
  ('Level Up', 'Reach level 5', '🚀', 'level_reached', 5),
  ('Engaged Employee', 'Complete 5 activities in a week', '💼', 'weekly_activities', 5),
  ('Team Player', 'Participate in 20 activities', '🤝', 'total_activities', 20)
ON CONFLICT DO NOTHING;

-- Insert sample rewards
INSERT INTO rewards (title, description, points_required, category, is_active) VALUES
  ('Coffee Voucher', 'Get a free coffee at the company cafe', 100, 'Food & Drink', true),
  ('Extra Day Off', 'Enjoy an additional paid day off', 500, 'Time Off', true),
  ('Gift Card $25', 'Amazon gift card worth $25', 250, 'Shopping', true),
  ('Gift Card $50', 'Amazon gift card worth $50', 450, 'Shopping', true),
  ('Lunch with CEO', 'Have lunch with the CEO and leadership team', 1000, 'Experience', true),
  ('Premium Parking Spot', 'Reserved parking for one month', 300, 'Convenience', true),
  ('Work From Home Day', 'Extra work from home day for the month', 200, 'Flexibility', true),
  ('Team Lunch', 'Lunch for your entire team', 800, 'Food & Drink', true),
  ('Wellness Package', 'Gym membership for 3 months', 600, 'Health', true),
  ('Tech Upgrade', 'Upgrade your work equipment', 1500, 'Technology', true)
ON CONFLICT DO NOTHING;