/*
  # Update default dark mode preference

  ## Changes
  - Changes the default preferences for profiles table to set dark_mode to false instead of true
  - This affects new users who sign up after this migration
  
  ## Notes
  - Existing users will retain their current preferences
  - New users will now start with light mode by default
*/

-- Update the default preferences to have dark_mode set to false
ALTER TABLE profiles 
ALTER COLUMN preferences 
SET DEFAULT '{"notifications": true, "dark_mode": false}'::jsonb;