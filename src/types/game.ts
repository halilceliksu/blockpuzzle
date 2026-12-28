export type GemType = 'diamond' | 'gold' | 'ruby' | 'emerald' | 'sapphire';

export type SpecialTileType =
  | 'multiplier2x'
  | 'row_blast'
  | 'col_blast'
  | 'prism'
  | 'cute_bomb';

export type BlockColor =
  | 'amber'
  | 'crimson'
  | 'emerald'
  | 'sapphire'
  | 'amethyst'
  | 'cyan'
  | 'rose'
  | 'obsidian';

export type PieceShapeId =
  | 'I4_H'
  | 'I4_V'
  | 'O4'
  | 'T4_U'
  | 'T4_D'
  | 'T4_L'
  | 'T4_R'
  | 'S4_H'
  | 'S4_V'
  | 'Z4_H'
  | 'Z4_V'
  | 'J4_U'
  | 'J4_D'
  | 'J4_L'
  | 'J4_R'
  | 'L4_U'
  | 'L4_D'
  | 'L4_L'
  | 'L4_R'
  | 'DOT1'
  | 'DOM2_H'
  | 'DOM2_V'
  | 'LINE3_H'
  | 'LINE3_V'
  | 'CORNER3_TL'
  | 'CORNER3_TR'
  | 'CORNER3_BL'
  | 'CORNER3_BR'
  | 'RECT2X3'
  | 'RECT3X2'
  | 'PLUS5'
  | 'SQ3X3'
  | 'U5'
  | 'Z5'
  | 'T5'
  | 'L5'
  | 'DIAG2';

export type PieceCategory = 'tetromino' | 'mini' | 'grand';

export interface PieceCellOffset {
  dr: number;
  dc: number;
  gem?: GemType | null;
  special?: SpecialTileType | null;
}

export interface PieceTemplate {
  shapeId: PieceShapeId;
  name: string;
  nameTr?: string;
  category: PieceCategory;
  defaultColor: BlockColor;
  cells: Array<{ dr: number; dc: number }>;
  width: number;
  height: number;
  weight: number;
  difficultyRating?: number;
}

export interface TrayPiece {
  uid: string;
  shapeId: PieceShapeId;
  name: string;
  category: PieceCategory;
  color: BlockColor;
  cells: PieceCellOffset[];
  width: number;
  height: number;
  placed: boolean;
  canFit: boolean;
  rotationSteps?: number;
}

export interface GridCell {
  filled: boolean;
  blocked?: boolean; // carved architectural wall: cannot place blocks, excluded from line completion
  color: BlockColor | null;
  gem: GemType | null;
  special?: SpecialTileType | null;
  iceLayers: number; // 0 = no ice, 1 = frost, 2 = crystal ice
  locked: boolean; // caged cell: first clear removes lock before clearing
  dewShell?: boolean; // 2-stage morning-dew / sugar-glass fruit shell: 1st clear cracks shell & wakes fruit, 2nd clear harvests
  originPreset: boolean;
}

export type BoardGrid = GridCell[][];

export type ChapterId =
  | 'golden_courtyard'
  | 'emerald_sanctum'
  | 'ruby_vault'
  | 'sapphire_spire'
  | 'diamond_crown';

export interface ChapterConfig {
  id: ChapterId;
  index: number;
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  loreTr?: string;
  loreEn?: string;
  accentColor: string;
  secondaryColor: string;
  levelRange: [number, number];
  emblemGem: GemType;
}

export type LevelGoalType = 'gem' | 'color' | 'score' | 'clear_ice' | 'clear_lines';

export interface LevelGoal {
  id: string;
  type: LevelGoalType;
  gem?: GemType;
  color?: BlockColor;
  target: number;
  current: number;
}

export interface PresetCellSpec {
  row: number;
  col: number;
  color: BlockColor;
  gem?: GemType;
  special?: SpecialTileType;
  iceLayers?: number;
  locked?: boolean;
  dewShell?: boolean;
}

export type LevelDifficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'master';

export interface StarterPieceSpec {
  shapeId: PieceShapeId;
  color?: BlockColor;
  gems?: Record<number, GemType>;
  specials?: Record<number, SpecialTileType>;
}

export interface LevelConfig {
  id: number;
  chapterId: ChapterId;
  nameTr: string;
  nameEn: string;
  subtitleTr: string;
  subtitleEn: string;
  boardSize: number;
  blockedCells?: Array<{ row: number; col: number }>;
  presetCells: PresetCellSpec[];
  starterTray?: StarterPieceSpec[];
  goals: Array<Omit<LevelGoal, 'current'>>;
  starThresholds: [number, number, number];
  gemSpawnWeights: Partial<Record<GemType, number>>;
  colorSpawnWeights?: Partial<Record<BlockColor, number>>;
  /**
   * When set, ~2/3 of the board starts pre-filled in this distinct relic color,
   * while player tray pieces strictly spawn in contrasting bright colors so ONLY
   * clearing the initial pre-filled blocks finishes the level!
   */
  boardPurgeColor?: BlockColor;
  gemSpawnChance: number;
  tetrominoWeight: number;
  allowGrandPieces: boolean;
  rewardGold: number;
  difficulty: LevelDifficulty;
  parMoves?: number;
  isBoss?: boolean;
  enableSubgridClear?: boolean;
  hintTr?: string;
  hintEn?: string;
}

export type BoosterType = 'hammer' | 'shuffle' | 'bomb' | 'undo' | 'rotate';

export type GameMode = 'level' | 'endless' | 'daily' | 'subgrid' | 'blitz';

export type GameStatus = 'playing' | 'victory' | 'defeat' | 'paused';

export type BoardTension = 'safe' | 'caution' | 'critical';

export type MoveGrade = 'S' | 'A' | 'B' | 'C';

export interface BoardMetrics {
  emptyCells: number;
  totalCells: number;
  occupancyRatio: number;
  largestOpenSquare: number;
  tension: BoardTension;
}

export interface HintMove {
  pieceUid: string;
  originRow: number;
  originCol: number;
  score: number;
  expectedLines: number;
  expectedGems: number;
}

export interface ClearedSubgridEvent {
  boxRow: number; // 0..2 on 9x9
  boxCol: number; // 0..2 on 9x9
}

export interface ClearedGemEvent {
  row: number;
  col: number;
  gem: GemType;
  color: BlockColor;
}

export interface ClearedCellEvent {
  row: number;
  col: number;
  color: BlockColor;
  gem: GemType | null;
  special?: SpecialTileType | null;
  hadIce: boolean;
  wasLocked: boolean;
  dewShellCracked?: boolean;
}

export interface PlacementResult {
  valid: boolean;
  placedCells: Array<{
    row: number;
    col: number;
    color: BlockColor;
    gem: GemType | null;
    special?: SpecialTileType | null;
  }>;
  clearedRows: number[];
  clearedCols: number[];
  clearedSubgrids?: ClearedSubgridEvent[];
  clearedCells: ClearedCellEvent[];
  collectedGems: ClearedGemEvent[];
  iceMeltedCount: number;
  locksBrokenCount: number;
  dewShellsCrackedCount?: number;
  linesCleared: number;
  pointsEarned: number;
  comboMultiplier: number;
  streakCount: number;
  comboChain?: number;
  comboGraceMoves?: number;
  allClearBonus: boolean;
  trayRefilled: boolean;
  nextStatus: GameStatus;
  feverTriggered?: boolean;
  feverActive?: boolean;
  clutchSave?: boolean;
  harmonyBonus?: boolean;
  specialTriggers?: Array<{ row: number; col: number; type: SpecialTileType }>;
  blitzTimeAdded?: number;
}

export interface ClearPreview {
  valid: boolean;
  cells: Array<{
    row: number;
    col: number;
    gem: GemType | null;
    special?: SpecialTileType | null;
  }>;
  willClearRows: number[];
  willClearCols: number[];
  willClearSubgrids?: ClearedSubgridEvent[];
  willBombBlastCells?: Array<{ row: number; col: number }>;
  willCollectGems: Array<{ row: number; col: number; gem: GemType }>;
}

export interface UndoSnapshot {
  grid: BoardGrid;
  tray: TrayPiece[];
  heldPiece: TrayPiece | null;
  holdUsedThisDeal: boolean;
  score: number;
  moves: number;
  streak: number;
  maxStreak: number;
  comboChain?: number;
  comboGraceMoves?: number;
  maxComboChain?: number;
  totalLinesCleared: number;
  goals: LevelGoal[];
  collectedGems: Record<GemType, number>;
  collectedColors?: Record<BlockColor, number>;
  dealIndex: number;
  feverMeter: number;
  feverTurnsLeft: number;
  bestMovePoints: number;
}

export interface GameState {
  mode: GameMode;
  levelId: number | null;
  boardSize: number;
  grid: BoardGrid;
  tray: TrayPiece[];
  score: number;
  moves: number;
  streak: number;
  maxStreak: number;
  comboChain?: number;
  comboGraceMoves?: number;
  maxComboChain?: number;
  totalLinesCleared: number;
  goals: LevelGoal[];
  collectedGems: Record<GemType, number>;
  collectedColors?: Record<BlockColor, number>;
  status: GameStatus;
  activeBooster: BoosterType | null;
  dealIndex: number;
  lastPlacement: PlacementResult | null;
  goldEarnedThisRun: number;
  starsEarned: number;
  // Phase II Enhanced Mechanics
  enableSubgridClear?: boolean;
  heldPiece?: TrayPiece | null;
  holdUsedThisDeal?: boolean;
  undoStack?: UndoSnapshot[];
  feverMeter?: number; // 0..100
  feverTurnsLeft?: number;
  blitzSecondsLeft?: number;
  dailyDateKey?: string | null;
  bestMovePoints?: number;
  parMoves?: number;
  subgridClearsThisRun?: number;
  feverActivationsThisRun?: number;
  clutchSavesThisRun?: number;
}

export type ThemeId =
  | 'obsidian_gold'
  | 'emerald_palace'
  | 'midnight_sapphire'
  | 'ivory_marble'
  | 'royal_amethyst'
  | 'warm_walnut';

export type SoundPackId =
  | 'crystal_harp'
  | 'artisan_wood'
  | 'celestial_synth'
  | 'glazed_ceramic';

export type Language = 'en' | 'de' | 'fr' | 'ar' | 'tr';

export interface UserSettings {
  language: Language;
  sfxEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  hapticsEnabled: boolean;
  reducedMotion: boolean;
  colorblindMode: boolean;
  showPlacementHints: boolean;
  activeTheme: ThemeId;
  soundPack?: SoundPackId;
  showKeyboardHints?: boolean;
  highContrast?: boolean;
}

export interface LevelProgress {
  completed: boolean;
  stars: number;
  bestScore: number;
  attempts: number;
  bestMoves?: number;
  consecutiveFails?: number;
}

export interface DailyQuest {
  id: string;
  dateKey: string;
  type: 'lines' | 'gems' | 'diamonds' | 'streak' | 'games' | 'score';
  titleTr: string;
  titleEn: string;
  target: number;
  current: number;
  rewardGold: number;
  claimed: boolean;
}

export interface HallOfFameEntry {
  score: number;
  date: string;
  linesCleared: number;
  maxStreak: number;
}

export interface SavedGameSession {
  savedAt: string;
  state: GameState;
  levelId: number | null;
  mode: GameMode;
}

export interface AchievementDefinition {
  id: string;
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  rewardGold: number;
  icon: string;
  target: number;
  statKey:
    | 'levelsCompleted'
    | 'totalLinesCleared'
    | 'totalDiamonds'
    | 'totalGoldGems'
    | 'totalGems'
    | 'maxStreak'
    | 'maxMultiClear'
    | 'totalStars'
    | 'endlessBestScore'
    | 'gamesPlayed'
    | 'dailyCompleted'
    | 'subgridClears'
    | 'blitzBestScore'
    | 'feverActivations'
    | 'clutchSaves'
    | 'chapterChestsClaimed';
}

export interface PlayerStats {
  gamesPlayed: number;
  levelsCompleted: number;
  totalLinesCleared: number;
  totalBlocksPlaced: number;
  totalDiamonds: number;
  totalGoldGems: number;
  totalRubies: number;
  totalEmeralds: number;
  totalSapphires: number;
  totalGems: number;
  maxStreak: number;
  maxMultiClear: number;
  totalStars: number;
  endlessBestScore: number;
  dailyCompleted?: number;
  subgridClears?: number;
  subgridBestScore?: number;
  blitzBestScore?: number;
  feverActivations?: number;
  clutchSaves?: number;
  chapterChestsClaimed?: number;
}

export interface PlayerProfile {
  schemaVersion: number;
  gold: number;
  gemsBank: Record<GemType, number>;
  highestUnlockedLevel: number;
  levels: Record<number, LevelProgress>;
  boosters: Record<BoosterType, number>;
  unlockedThemes: ThemeId[];
  unlockedAchievements: Record<string, { unlockedAt: string; claimed: boolean }>;
  stats: PlayerStats;
  lastDailyClaimDate: string | null;
  dailyStreak: number;
  hasSeenOnboarding: boolean;
  settings: UserSettings;
  // Phase II Meta Progression
  xp?: number;
  levelWinStreak?: number;
  completedDailyDates?: string[];
  dailyQuests?: DailyQuest[];
  dailyQuestRerolledDate?: string | null;
  claimedChapterChests?: string[];
  hallOfFame?: Partial<Record<'endless' | 'subgrid' | 'blitz', HallOfFameEntry[]>>;
  savedSession?: SavedGameSession | null;
}

export type AppScreen = 'home' | 'map' | 'game';
