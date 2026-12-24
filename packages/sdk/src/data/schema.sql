CREATE TABLE games (
  id TEXT NOT NULL PRIMARY KEY,
  hunt_id TEXT NOT NULL,
  starts_at INTEGER,
  ends_at INTEGER
);

CREATE TABLE teams (
  game_id TEXT NOT NULL,
  id TEXT NOT NULL,
  position INTEGER NOT NULL,
  name TEXT NOT NULL,
  PRIMARY KEY (game_id, id)
);

CREATE TABLE players (
  game_id TEXT NOT NULL,
  team_id TEXT NOT NULL,
  id TEXT NOT NULL,
  position INTEGER NOT NULL,
  name TEXT NOT NULL,
  PRIMARY KEY (game_id, id)
);

CREATE TABLE team_unlocks (
  game_id TEXT NOT NULL,
  team_id TEXT NOT NULL,
  quest_id TEXT NOT NULL,
  type TEXT NOT NULL,
  duration_ms INTEGER,
  count INTEGER,
  PRIMARY KEY (game_id, team_id, quest_id)
);

CREATE TABLE team_unlock_quests (
  game_id TEXT NOT NULL,
  team_id TEXT NOT NULL,
  quest_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  required_quest_id TEXT NOT NULL,
  PRIMARY KEY (game_id, team_id, quest_id, position)
);

CREATE TABLE play_events (
  position INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  game_id TEXT NOT NULL,
  team_id TEXT NOT NULL,
  type TEXT NOT NULL,
  at INTEGER NOT NULL,
  player_id TEXT,
  quest_id TEXT,
  hint_id TEXT,
  submission_id TEXT,
  status TEXT,
  answer_type TEXT,
  answer_text TEXT
);

CREATE INDEX play_events_game_id ON play_events (game_id);

CREATE TABLE event_media (
  event_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  media_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  PRIMARY KEY (event_id, position)
);
