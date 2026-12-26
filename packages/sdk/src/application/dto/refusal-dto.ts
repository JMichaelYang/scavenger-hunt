export type GetTeamRefusalDto = "gameNotFound" | "teamNotFound";

export type GetTeamProgressRefusalDto = "gameNotFound" | "teamNotFound";

export type SubmitAnswerRefusalDto =
  | "gameNotFound"
  | "teamNotFound"
  | "playerNotFound"
  | "gameNotRunning"
  | "questNotOpen"
  | "wrongAnswerType"
  | "emptyAnswer";

export type BuyHintRefusalDto =
  | "gameNotFound"
  | "teamNotFound"
  | "playerNotFound"
  | "gameNotRunning"
  | "questNotOpen"
  | "questAlreadyPassed"
  | "hintNotNext"
  | "hintNotForSale";

export type StartUploadRefusalDto = "gameNotFound" | "teamNotFound" | "playerNotFound" | "unsupportedFileType";

export type GetPlayerMediaUrlRefusalDto =
  | "gameNotFound"
  | "teamNotFound"
  | "playerNotFound"
  | "gameNotOver"
  | "mediaNotFound";

export type GetGalleryRefusalDto = "gameNotFound" | "teamNotFound" | "playerNotFound" | "gameNotOver";

export type GetStandingsRefusalDto = "gameNotFound" | "gameNotOver";

export type DrawTeamsRefusalDto = "invalidTeamCount";

export type CreateGameRefusalDto = "huntNotFound" | "gameAlreadyExists" | "invalidHunt" | "invalidTeams";

export type StartGameRefusalDto = "gameNotFound" | "alreadyStarted" | "startInPast";

export type ChangeGameEndRefusalDto = "gameNotFound" | "notStarted" | "endInPast";

export type DeleteGameRefusalDto = "gameNotFound" | "gameRunning";

export type OpenQuestRefusalDto =
  | "gameNotFound"
  | "teamNotFound"
  | "questNotFound"
  | "gameNotRunning"
  | "questAlreadyOpen";

export type SetSubmissionStatusRefusalDto = "gameNotFound" | "submissionNotFound";

export type GetGameOverviewRefusalDto = "gameNotFound";

export type GetHostMediaUrlRefusalDto = "gameNotFound" | "teamNotFound" | "mediaNotFound";
