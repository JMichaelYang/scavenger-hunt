-- Create "games" table
CREATE TABLE `games` (
  `id` text NOT NULL,
  `hunt_id` text NOT NULL,
  `starts_at` integer NULL,
  `ends_at` integer NULL,
  PRIMARY KEY (`id`)
);
-- Create "teams" table
CREATE TABLE `teams` (
  `game_id` text NOT NULL,
  `id` text NOT NULL,
  `position` integer NOT NULL,
  `name` text NOT NULL,
  PRIMARY KEY (`game_id`, `id`)
);
-- Create "players" table
CREATE TABLE `players` (
  `game_id` text NOT NULL,
  `team_id` text NOT NULL,
  `id` text NOT NULL,
  `position` integer NOT NULL,
  `name` text NOT NULL,
  PRIMARY KEY (`game_id`, `id`)
);
-- Create "team_unlocks" table
CREATE TABLE `team_unlocks` (
  `game_id` text NOT NULL,
  `team_id` text NOT NULL,
  `quest_id` text NOT NULL,
  `type` text NOT NULL,
  `duration_ms` integer NULL,
  `count` integer NULL,
  PRIMARY KEY (`game_id`, `team_id`, `quest_id`)
);
-- Create "team_unlock_quests" table
CREATE TABLE `team_unlock_quests` (
  `game_id` text NOT NULL,
  `team_id` text NOT NULL,
  `quest_id` text NOT NULL,
  `position` integer NOT NULL,
  `required_quest_id` text NOT NULL,
  PRIMARY KEY (`game_id`, `team_id`, `quest_id`, `position`)
);
-- Create "play_events" table
CREATE TABLE `play_events` (
  `position` integer NULL PRIMARY KEY AUTOINCREMENT,
  `id` text NOT NULL,
  `game_id` text NOT NULL,
  `team_id` text NOT NULL,
  `type` text NOT NULL,
  `at` integer NOT NULL,
  `player_id` text NULL,
  `quest_id` text NULL,
  `hint_id` text NULL,
  `submission_id` text NULL,
  `status` text NULL,
  `answer_type` text NULL,
  `answer_text` text NULL
);
-- Create index "play_events_id" to table: "play_events"
CREATE UNIQUE INDEX `play_events_id` ON `play_events` (`id`);
-- Create index "play_events_game_id" to table: "play_events"
CREATE INDEX `play_events_game_id` ON `play_events` (`game_id`);
-- Create "event_media" table
CREATE TABLE `event_media` (
  `event_id` text NOT NULL,
  `position` integer NOT NULL,
  `media_id` text NOT NULL,
  `kind` text NOT NULL,
  PRIMARY KEY (`event_id`, `position`)
);
