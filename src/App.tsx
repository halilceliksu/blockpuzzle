import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Crown, Trophy, X } from 'lucide-react';
import { haptics } from './audio/haptics';
import { soundEngine } from './audio/soundEngine';
import { HomeScreen } from './components/HomeScreen';
import { VfxOverlay } from './components/VfxOverlay';
import { ACHIEVEMENTS } from './data/achievements';
import { getLanguageDir, t } from './data/i18n';
import { TOTAL_LEVELS } from './data/levels';
import {
  applyAtmosphereToDocument,
  applyBoardCraftToDocument,
  getAtmosphereForGame,
  getBoardCraftForLevel,
  isWoodCeramicLevel,
} from './data/levelAtmospheres';
import { applyThemeToDocument } from './data/themes';
import { useAppUpdate } from './hooks/useAppUpdate';
import type {
  LevelVictoryParams,
  RunEndedParams,
} from './store/storage';
import { useAppStore } from './store/useAppStore';
import './styles/screens.css';
import type {
  AppScreen,
  BoardTension,
  BoosterType,
  SavedGameSession,
} from './types/game';

const GameScreen = lazy(() => import('./components/GameScreen'));
const LevelMapScreen = lazy(() => import('./components/LevelMapScreen'));
const ShopModal = lazy(() => import('./components/ShopModal'));
const AchievementsModal = lazy(() => import('./components/AchievementsModal'));
const SettingsModal = lazy(() => import('./components/SettingsModal'));
const HowToPlayModal = lazy(() => import('./components/HowToPlayModal'));

type GlobalModal =
  | 'shop'
  | 'achievements'
  | 'settings'
  | 'howToPlay'
  | null;

interface ToastItem {
  id: number;
  kind: 'achievement' | 'chest';
  title: string;
  description: string;
}

export interface MapRevealInfo {
  completedLevelId: number;
  unlockedLevelId: number | null;
  wasNewlyUnlocked: boolean;
}

export function App(): React.ReactElement {
  const {
    profile,
    lowStockBoosters,
    recordLevelVictory,
    recordRunEnded,
    purchaseBooster,
    purchaseRoyalBundle,
    consumeBooster,
    purchaseOrEquipTheme,
    claimAchievementReward,
    claimChapterChest,
    saveActiveSession,
    clearActiveSession,
    exportBackup,
    importBackup,
    updateSettings,
    markOnboardingSeen,
    resetProfile,
  } = useAppStore();

  const [screen, setScreen] = useState<AppScreen>('home');
  const [activeLevelId, setActiveLevelId] = useState<number>(() =>
    Math.min(TOTAL_LEVELS, Math.max(1, profile.highestUnlockedLevel))
  );
  const [feverActive, setFeverActive] = useState<boolean>(false);
  const [boardTension, setBoardTension] = useState<BoardTension>('safe');
  const [runKey, setRunKey] = useState<number>(1);
  const [activeModal, setActiveModal] = useState<GlobalModal>(null);
  const [shopInitialTab, setShopInitialTab] = useState<'boosters' | 'themes'>('boosters');
  const [mapReveal, setMapReveal] = useState<MapRevealInfo | null>(null);
  const lastCompletedVictoryRef = React.useRef<MapRevealInfo | null>(null);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const { updateStatus, triggerUpdate, recheckUpdate } = useAppUpdate();
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Re-verify update status whenever returning to the Home screen
  useEffect(() => {
    if (screen === 'home') {
      void recheckUpdate();
    }
  }, [screen, recheckUpdate]);

  const lang = profile.settings.language;

  const openModal = useCallback((modal: Exclude<GlobalModal, null>) => {
    soundEngine.playModalOpen();
    if (modal === 'shop') {
      setShopInitialTab('boosters');
    }
    setActiveModal(modal);
  }, []);

  const openThemesShop = useCallback(() => {
    soundEngine.playModalOpen();
    setShopInitialTab('themes');
    setActiveModal('shop');
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  // Track browser online / offline connectivity for subtle offline indicator
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Apply base pastel theme when user equips/switches theme in Settings/Shop
  useEffect(() => {
    applyThemeToDocument(profile.settings.activeTheme);
  }, [profile.settings.activeTheme]);

  // Morph into each level's atmosphere + Wood-Ceramic Acoustic Craft (Enhancement 7.2)
  // on designated levels & Atelier structures, and cleanly restore standard theme on Home / Map.
  useEffect(() => {
    if (screen === 'game') {
      const atmosphere = getAtmosphereForGame('level', activeLevelId, null);
      const craft = getBoardCraftForLevel(activeLevelId);
      applyAtmosphereToDocument(atmosphere);
      applyBoardCraftToDocument(craft);
      soundEngine.setLevelSoundPackOverride(
        isWoodCeramicLevel(activeLevelId) ? 'glazed_ceramic' : null,
      );
    } else {
      applyBoardCraftToDocument('standard');
      soundEngine.setLevelSoundPackOverride(null);
      applyThemeToDocument(profile.settings.activeTheme);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, activeLevelId]);

  // Configure procedural Web Audio engine (including Sound Pack)
  useEffect(() => {
    soundEngine.configure({
      sfxEnabled: profile.settings.sfxEnabled,
      musicEnabled: profile.settings.musicEnabled,
      sfxVolume: profile.settings.sfxVolume,
      musicVolume: profile.settings.musicVolume,
      soundPack: profile.settings.soundPack ?? 'crystal_harp',
    });
  }, [
    profile.settings.sfxEnabled,
    profile.settings.musicEnabled,
    profile.settings.sfxVolume,
    profile.settings.musicVolume,
    profile.settings.soundPack,
  ]);

  // Configure mobile haptic feedback
  useEffect(() => {
    haptics.setEnabled(profile.settings.hapticsEnabled);
  }, [profile.settings.hapticsEnabled]);

  // Sync High-Contrast, Reduced Motion, Document Language, RTL Direction & Title
  useEffect(() => {
    const root = document.documentElement;
    const activeLang = profile.settings.language;
    root.dataset.highContrast = String(Boolean(profile.settings.highContrast));
    root.classList.toggle('reduced-motion', profile.settings.reducedMotion);
    root.lang = activeLang;
    root.dir = getLanguageDir(activeLang);
    document.title = `${t(activeLang, 'appTitle')} — ${t(activeLang, 'appSubtitle')}`;
  }, [
    profile.settings.highContrast,
    profile.settings.reducedMotion,
    profile.settings.language,
  ]);

  // Global Escape-to-close handler for open modals with clean close SFX
  useEffect(() => {
    if (!activeModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeModal !== 'achievements') {
          soundEngine.playModalClose();
        }
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal]);

  // Reset fever & tension ambient visuals whenever leaving the active game screen
  useEffect(() => {
    if (screen !== 'game') {
      if (feverActive) setFeverActive(false);
      if (boardTension !== 'safe') setBoardTension('safe');
    }
  }, [screen, feverActive, boardTension]);

  // Auto-dismiss celebratory toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showAchievementToast = useCallback(
    (achievementIds: string[]) => {
      if (achievementIds.length === 0) return;
      const firstDef = ACHIEVEMENTS.find((item) => item.id === achievementIds[0]);
      if (!firstDef) return;
      const label = t(lang, `ach_${firstDef.id}_title`);
      const suffix =
        achievementIds.length > 1 ? ` (+${achievementIds.length - 1})` : '';
      soundEngine.playUnlock();
      setToast({
        id: Date.now(),
        kind: 'achievement',
        title: t(lang, 'achievementUnlocked'),
        description: `${label}${suffix} · +${firstDef.rewardGold} ${t(lang, 'gold')}`,
      });
    },
    [lang]
  );

  const launchLevel = useCallback((levelId: number) => {
    const clamped = Math.min(TOTAL_LEVELS, Math.max(1, levelId));
    setMapReveal(null);
    lastCompletedVictoryRef.current = null;
    setFeverActive(false);
    setBoardTension('safe');
    setActiveLevelId(clamped);
    setRunKey((prev) => prev + 1);
    setScreen('game');
  }, []);

  const handleNavigateBackFromGame = useCallback(() => {
    setFeverActive(false);
    setBoardTension('safe');
    if (lastCompletedVictoryRef.current) {
      setMapReveal(lastCompletedVictoryRef.current);
      if (lastCompletedVictoryRef.current.unlockedLevelId !== null) {
        setActiveLevelId(lastCompletedVictoryRef.current.unlockedLevelId);
      }
      lastCompletedVictoryRef.current = null;
    }
    setScreen('map');
  }, []);

  const handleNextLevel = useCallback((nextLevelId: number) => {
    const nextId = Math.min(TOTAL_LEVELS, Math.max(1, nextLevelId));
    const reveal: MapRevealInfo = lastCompletedVictoryRef.current ?? {
      completedLevelId: Math.max(1, nextId - 1),
      unlockedLevelId: nextId,
      wasNewlyUnlocked: true,
    };
    lastCompletedVictoryRef.current = null;
    setFeverActive(false);
    setBoardTension('safe');
    setActiveLevelId(nextId);
    setMapReveal(reveal);
    setScreen('map');
  }, []);

  const handleReplay = useCallback(() => {
    lastCompletedVictoryRef.current = null;
    setFeverActive(false);
    setBoardTension('safe');
    setRunKey((prev) => prev + 1);
  }, []);

  const handleSaveSession = useCallback(
    (session: SavedGameSession | null) => {
      saveActiveSession(session);
    },
    [saveActiveSession]
  );

  const handleRecordVictory = useCallback(
    (params: LevelVictoryParams): string[] => {
      clearActiveSession();
      const hasNext = params.levelId < TOTAL_LEVELS;
      const nextId = hasNext ? params.levelId + 1 : null;
      const wasNewlyUnlocked =
        nextId !== null && nextId > profile.highestUnlockedLevel;
      lastCompletedVictoryRef.current = {
        completedLevelId: params.levelId,
        unlockedLevelId: nextId,
        wasNewlyUnlocked,
      };
      const result = recordLevelVictory(params);
      if (result.newlyUnlockedAchievements.length > 0) {
        showAchievementToast(result.newlyUnlockedAchievements);
      }
      return result.newlyUnlockedAchievements;
    },
    [clearActiveSession, profile.highestUnlockedLevel, recordLevelVictory, showAchievementToast]
  );

  const handleRecordRunEnded = useCallback(
    (params: RunEndedParams): string[] => {
      clearActiveSession();
      const result = recordRunEnded(params);
      if (result.newlyUnlockedAchievements.length > 0) {
        showAchievementToast(result.newlyUnlockedAchievements);
      }
      return result.newlyUnlockedAchievements;
    },
    [clearActiveSession, recordRunEnded, showAchievementToast]
  );

  const handleConsumeBooster = useCallback(
    (booster: BoosterType): boolean => {
      return consumeBooster(booster).ok;
    },
    [consumeBooster]
  );

  const handleMarkOnboardingSeen = useCallback(() => {
    markOnboardingSeen();
  }, [markOnboardingSeen]);

  const handleClaimChapterChest = useCallback(
    (
      chestId: string,
      rewardGold: number,
      boosters: Partial<Record<BoosterType, number>>
    ) => {
      const result = claimChapterChest(chestId, rewardGold, boosters);
      if (result.claimed) {
        setToast({
          id: Date.now(),
          kind: 'chest',
          title: t(lang, 'chapterChest'),
          description: `${t(lang, 'chapterChestBonusLabel', { gold: result.rewardGold })} · +120 XP`,
        });
        if (result.newlyUnlockedAchievements.length > 0) {
          showAchievementToast(result.newlyUnlockedAchievements);
        }
      }
      return { claimed: result.claimed, rewardGold: result.rewardGold };
    },
    [claimChapterChest, lang, showAchievementToast]
  );

  const handleImportBackup = useCallback(
    (json: string) => {
      const res = importBackup(json);
      if (res.ok) {
        setToast({
          id: Date.now(),
          kind: 'chest',
          title: t(lang, 'backupSection'),
          description: t(lang, 'backupImported'),
        });
      }
      return { ok: res.ok };
    },
    [importBackup, lang]
  );

  const handleResetProgress = useCallback(() => {
    resetProfile();
    setActiveLevelId(1);
    setFeverActive(false);
    setBoardTension('safe');
    setScreen('home');
    setActiveModal(null);
  }, [resetProfile]);

  return (
    <div className="aurelia-shell">
      {/* Persistent Root Luxury Canvas VFX Layer (Fever + Tension Vignette) */}
      <VfxOverlay
        feverActive={feverActive}
        tension={boardTension}
        reducedMotion={profile.settings.reducedMotion}
      />

      {/* Subtle Offline PWA Indicator (only displayed when browser is offline) */}
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 110,
            pointerEvents: 'none',
          }}
        >
          <span className="aurelia-offline-pill">
            {t(lang, 'offlineNotice')}
          </span>
        </div>
      )}

      {/* Celebratory Global Toast */}
      {toast && (
        <div className="aurelia-toast-wrap" role="status" aria-live="polite">
          <div
            className="aurelia-toast"
            onClick={() => {
              if (toast.kind === 'achievement') {
                openModal('achievements');
                setToast(null);
              }
            }}
            style={toast.kind === 'achievement' ? { cursor: 'pointer' } : undefined}
          >
            <span className="aurelia-toast__icon" aria-hidden="true">
              {toast.kind === 'achievement' && <Trophy size={19} />}
              {toast.kind === 'chest' && <Crown size={19} />}
            </span>
            <div className="aurelia-toast__body">
              <div className="aurelia-toast__title">{toast.title}</div>
              <div className="aurelia-toast__desc">{toast.description}</div>
            </div>
            <button
              type="button"
              className="aurelia-toast__close"
              onClick={(e) => {
                e.stopPropagation();
                setToast(null);
              }}
              aria-label={t(lang, 'close')}
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Active Screen — Single Adventure Campaign Mode */}
      {screen === 'home' && (
        <HomeScreen
          profile={profile}
          onPlay={() => setScreen('map')}
          onOpenSettings={() => openModal('settings')}
          updateStatus={updateStatus}
          onTriggerUpdate={triggerUpdate}
        />
      )}

      <Suspense fallback={null}>
        {screen === 'map' && (
          <LevelMapScreen
            profile={profile}
            mapReveal={mapReveal}
            onDismissMapReveal={() => setMapReveal(null)}
            onSelectLevel={launchLevel}
            onBack={() => {
              setMapReveal(null);
              setScreen('home');
            }}
            onOpenShop={() => openModal('shop')}
            onClaimChapterChest={handleClaimChapterChest}
          />
        )}

        {screen === 'game' && (
          <GameScreen
            mode="level"
            levelId={activeLevelId}
            dailyDateKey={null}
            profile={profile}
            runKey={runKey}
            onNavigateBack={handleNavigateBackFromGame}
            onNextLevel={handleNextLevel}
            onReplay={handleReplay}
            onOpenShop={() => openModal('shop')}
            onOpenSettings={() => openModal('settings')}
            onOpenHowToPlay={() => openModal('howToPlay')}
            onSaveSession={handleSaveSession}
            onFeverStateChange={setFeverActive}
            onTensionChange={setBoardTension}
            onRecordVictory={handleRecordVictory}
            onRecordRunEnded={handleRecordRunEnded}
            onConsumeBooster={handleConsumeBooster}
            onMarkOnboardingSeen={handleMarkOnboardingSeen}
          />
        )}
      </Suspense>

      {/* Code-Split Lazy Global Modals */}
      <Suspense fallback={null}>
        {activeModal === 'shop' && (
          <ShopModal
            profile={profile}
            lowStockBoosters={lowStockBoosters}
            initialTab={shopInitialTab}
            onClose={closeModal}
            onBuyBooster={purchaseBooster}
            onBuyRoyalBundle={purchaseRoyalBundle}
            onBuyOrEquipTheme={purchaseOrEquipTheme}
          />
        )}

        {activeModal === 'achievements' && (
          <AchievementsModal
            profile={profile}
            onClose={closeModal}
            onClaimAchievement={claimAchievementReward}
          />
        )}

        {activeModal === 'howToPlay' && (
          <HowToPlayModal language={lang} onClose={closeModal} />
        )}

        {activeModal === 'settings' && (
          <SettingsModal
            settings={profile.settings}
            inGame={screen === 'game'}
            onUpdateSettings={updateSettings}
            onGoHome={() => {
              closeModal();
              setFeverActive(false);
              setBoardTension('safe');
              setScreen('home');
            }}
            onReplay={() => {
              closeModal();
              handleReplay();
            }}
            onOpenThemes={openThemesShop}
            onOpenHowToPlay={() => openModal('howToPlay')}
            onExportBackup={exportBackup}
            onImportBackup={handleImportBackup}
            onResetProgress={handleResetProgress}
            onClose={closeModal}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
