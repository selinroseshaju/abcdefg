import { useCallback, useEffect, useState } from 'react';
import {
  completeMissionApi,
  fetchGameState,
  FullGameState,
  saveProfile,
  updateAudioSettings,
} from './services/api';
import { soundEngine } from './audio/soundEngine';
import { WorldId } from './types/game';
import { WORLDS } from './data/worlds';
import { FlyingCoinsBurst } from './components/effects/FlyingCoinsBurst';
import { CinematicIntro } from './components/CinematicIntro';
import { HomeAdventureScreen } from './components/HomeAdventureScreen';
import { CharacterCustomizerModal } from './components/CharacterCustomizerModal';
import { WorldMapScreen } from './components/WorldMapScreen';
import { MissionCelebrationModal } from './components/MissionCelebrationModal';
import { MemoryGardenScreen } from './components/MemoryGardenScreen';
import { FlashcardsScreen } from './components/FlashcardsScreen';
import { StickerAlbumScreen } from './components/StickerAlbumScreen';
import { ParentDashboardScreen } from './components/ParentDashboardScreen';
import { PictureQuest } from './components/worlds/PictureQuest';
import { World1AlphabetForest } from './components/worlds/World1AlphabetForest';
import { World2NumberKingdom } from './components/worlds/World2NumberKingdom';
import { World3MathsCave } from './components/worlds/World3MathsCave';
import { World4ColourParadise } from './components/worlds/World4ColourParadise';
import { World5AnimalJungle } from './components/worlds/World5AnimalJungle';
import { World6UnderwaterWorld } from './components/worlds/World6UnderwaterWorld';
import { World7GrandCastle } from './components/worlds/World7GrandCastle';

type Screen = 'home' | 'map' | 'world' | 'memory' | 'flashcards' | 'stickers' | 'parent';

export function App() {
  const [gameState, setGameState] = useState<FullGameState | null>(null);
  const [showIntro, setShowIntro] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [isNamed, setIsNamed] = useState(() => Boolean(localStorage.getItem('wonderlearn_named')));
  const [screen, setScreen] = useState<Screen>('home');
  const [activeWorld, setActiveWorld] = useState<WorldId>('alphabet-forest');
  const [activeMissionIdx, setActiveMissionIdx] = useState(0);
  const [coinBurstKey, setCoinBurstKey] = useState(0);
  const [celebration, setCelebration] = useState<{
    missionTitle: string;
    nextLevelLabel: string;
    starsEarned: number;
    stickers: string[];
  } | null>(null);

  const loadState = useCallback(async () => {
    const data = await fetchGameState();
    setGameState(data);
    soundEngine.setSettings({
      music_volume: data.profile.music_volume,
      voice_volume: data.profile.voice_volume,
      sfx_volume: data.profile.sfx_volume,
      muted: data.profile.muted,
      voice_enabled: data.profile.voice_enabled,
    });
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  if (!gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-400 text-white font-display text-2xl font-bold">
        Loading Learn with ISA — WonderWorld...
      </div>
    );
  }

  const { profile, progress, unlocked_stickers, memory_items, pronunciation_logs, ai_status } = gameState;

  const handleSaveProfile = async (payload: {
    name: string;
    character_name: string;
    avatar: string;
    favorite_color: string;
    pet_sticker: string;
    age_group: number;
  }) => {
    try {
      const updated = await saveProfile(payload, profile.id);
      setGameState((prev) => (prev ? { ...prev, profile: updated } : prev));
    } catch {
      setGameState((prev) => (prev ? { ...prev, profile: { ...prev.profile, ...payload } } : prev));
    }
    localStorage.setItem('wonderlearn_named', '1');
    setIsNamed(true);
  };

  const handleCompleteMission = async (
    worldId: WorldId,
    missionId: string,
    score: number,
    stars: number,
    concepts: { concept_id: string; topic: string; prompt: string; answer: string }[]
  ) => {
    let stickers: string[] = [];

    // Always persist stars/coins/progress locally first so refresh keeps everything!
    setCoinBurstKey((k) => k + 1);
    setGameState((prev) => {
      if (!prev) return prev;
      const exists = prev.progress.some((p) => p.world_id === worldId && p.mission_id === missionId);
      const nextProgress = exists
        ? prev.progress.map((p) =>
            p.world_id === worldId && p.mission_id === missionId
              ? { ...p, completed: true, stars_earned: Math.max(p.stars_earned, stars), best_score: Math.max(p.best_score, score), attempts: p.attempts + 1 }
              : p
          )
        : [
            ...prev.progress,
            { world_id: worldId, mission_id: missionId, completed: true, stars_earned: stars, best_score: score, attempts: 1 },
          ];
      const nextState: FullGameState = {
        ...prev,
        profile: { ...prev.profile, stars: prev.profile.stars + stars },
        progress: nextProgress,
      };
      localStorage.setItem('wonderlearn_state_cache', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await completeMissionApi({
        profile_id: profile.id,
        world_id: worldId,
        mission_id: missionId,
        score,
        stars_earned: stars,
        duration_seconds: 45,
        concepts,
      });
      stickers = res.newly_unlocked_stickers || [];
      await loadState();
    } catch {
      // LocalStorage fallback already saved!
    }

    const worldIdx = WORLDS.findIndex((w) => w.id === worldId);
    const worldDef = WORLDS[worldIdx];
    const mIdx = worldDef?.missions.findIndex((m) => m.id === missionId) ?? 0;
    const nextMission = worldDef?.missions[mIdx + 1];
    const nextWorld = WORLDS[worldIdx + 1];
    const nextLabel = nextMission
      ? `Level ${mIdx + 2}: ${nextMission.title}`
      : nextWorld
      ? `Chapter ${nextWorld.number}: ${nextWorld.title}`
      : 'Adventure Map';

    setCelebration({
      missionTitle: worldDef?.missions[mIdx]?.title || worldDef?.title || 'Magical Mission',
      nextLevelLabel: nextLabel,
      starsEarned: stars,
      stickers,
    });
  };

  const handleToggleMute = async () => {
    const nextMuted = !profile.muted;
    soundEngine.setSettings({ muted: nextMuted });
    setGameState((prev) => (prev ? { ...prev, profile: { ...prev.profile, muted: nextMuted } } : prev));
    try {
      await updateAudioSettings(profile.id, {
        music_volume: profile.music_volume,
        voice_volume: profile.voice_volume,
        sfx_volume: profile.sfx_volume,
        muted: nextMuted,
        voice_enabled: profile.voice_enabled,
      });
    } catch {
      // ignore offline
    }
  };

  return (
    <>
      <FlyingCoinsBurst burstKey={coinBurstKey} amount={10} />
      {showIntro && (
        <CinematicIntro
          initialName={profile.name}
          initialCharName={profile.character_name}
          onComplete={async (explorerName, charName) => {
            localStorage.setItem('wonderlearn_intro_seen', '1');
            if (explorerName) {
              await handleSaveProfile({
                name: explorerName,
                character_name: charName || profile.character_name,
                avatar: profile.avatar,
                favorite_color: profile.favorite_color,
                pet_sticker: profile.pet_sticker,
                age_group: profile.age_group,
              });
            }
            setShowIntro(false);
            setScreen('home');
          }}
          onSkip={() => {
            localStorage.setItem('wonderlearn_intro_seen', '1');
            setShowIntro(false);
            setScreen('home');
            if (!localStorage.getItem('wonderlearn_named')) {
              setShowCustomizer(true);
            }
          }}
        />
      )}

      {screen === 'home' && (
        <HomeAdventureScreen
          profile={profile}
          isNamed={isNamed}
          progress={progress}
          onStartAdventure={() => {
            if (!isNamed) {
              setShowCustomizer(true);
            } else {
              setScreen('map');
            }
          }}
          onWatchIntro={() => setShowIntro(true)}
          onOpenWorld={(wId) => {
            setActiveWorld(wId);
            setActiveMissionIdx(0);
            setScreen('world');
          }}
          onNavigate={(target) => setScreen(target)}
          onOpenCustomizer={() => setShowCustomizer(true)}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'map' && (
        <WorldMapScreen
          profile={profile}
          progress={progress}
          onSelectWorld={(wId) => {
            setActiveWorld(wId);
            setActiveMissionIdx(0);
            setScreen('world');
          }}
          onBackHome={() => setScreen('home')}
        />
      )}

      {screen === 'world' && activeMissionIdx < 4 && activeWorld === 'alphabet-forest' && (
        <World1AlphabetForest
          profile={profile}
          aiStatus={ai_status}
          missionIdx={activeMissionIdx}
          onSelectMission={setActiveMissionIdx}
          onCompleteMission={(mId, score, stars, concepts) =>
            handleCompleteMission('alphabet-forest', mId, score, stars, concepts)
          }
          onExit={() => setScreen('map')}
        />
      )}

      {screen === 'world' && activeMissionIdx < 4 && activeWorld === 'number-kingdom' && (
        <World2NumberKingdom
          profile={profile}
          missionIdx={activeMissionIdx}
          onSelectMission={setActiveMissionIdx}
          onCompleteMission={(mId, score, stars, concepts) =>
            handleCompleteMission('number-kingdom', mId, score, stars, concepts)
          }
          onExit={() => setScreen('map')}
        />
      )}

      {screen === 'world' && activeMissionIdx < 4 && activeWorld === 'maths-cave' && (
        <World3MathsCave
          profile={profile}
          missionIdx={activeMissionIdx}
          onSelectMission={setActiveMissionIdx}
          onCompleteMission={(mId, score, stars, concepts) =>
            handleCompleteMission('maths-cave', mId, score, stars, concepts)
          }
          onExit={() => setScreen('map')}
        />
      )}

      {screen === 'world' && activeMissionIdx < 4 && activeWorld === 'colour-paradise' && (
        <World4ColourParadise
          profile={profile}
          missionIdx={activeMissionIdx}
          onSelectMission={setActiveMissionIdx}
          onCompleteMission={(mId, score, stars, concepts) =>
            handleCompleteMission('colour-paradise', mId, score, stars, concepts)
          }
          onExit={() => setScreen('map')}
        />
      )}

      {screen === 'world' && activeMissionIdx < 4 && activeWorld === 'animal-jungle' && (
        <World5AnimalJungle
          profile={profile}
          missionIdx={activeMissionIdx}
          onSelectMission={setActiveMissionIdx}
          onCompleteMission={(mId, score, stars, concepts) =>
            handleCompleteMission('animal-jungle', mId, score, stars, concepts)
          }
          onExit={() => setScreen('map')}
        />
      )}

      {screen === 'world' && activeMissionIdx < 4 && activeWorld === 'underwater-world' && (
        <World6UnderwaterWorld
          profile={profile}
          missionIdx={activeMissionIdx}
          onSelectMission={setActiveMissionIdx}
          onCompleteMission={(mId, score, stars, concepts) =>
            handleCompleteMission('underwater-world', mId, score, stars, concepts)
          }
          onExit={() => setScreen('map')}
        />
      )}

      {screen === 'world' && activeMissionIdx < 4 && activeWorld === 'grand-castle' && (
        <World7GrandCastle
          profile={profile}
          missionIdx={activeMissionIdx}
          onSelectMission={setActiveMissionIdx}
          onCompleteMission={(mId, score, stars, concepts) =>
            handleCompleteMission('grand-castle', mId, score, stars, concepts)
          }
          onExit={() => setScreen('map')}
        />
      )}

      {screen === 'world' && activeMissionIdx >= 4 && (
        <PictureQuest
          key={`${activeWorld}-${activeMissionIdx}`}
          worldId={activeWorld}
          profile={profile}
          missionIdx={activeMissionIdx}
          onSelectMission={setActiveMissionIdx}
          onCompleteMission={(mId, score, stars, concepts) => handleCompleteMission(activeWorld, mId, score, stars, concepts)}
          onExit={() => setScreen('map')}
        />
      )}

      {screen === 'memory' && (
        <MemoryGardenScreen
          profile={profile}
          items={memory_items}
          onRefreshState={loadState}
          onBackHome={() => setScreen('home')}
        />
      )}

      {screen === 'flashcards' && (
        <FlashcardsScreen profile={profile} onBackHome={() => setScreen('home')} />
      )}

      {screen === 'stickers' && (
        <StickerAlbumScreen
          profile={profile}
          unlockedIds={unlocked_stickers.map((s) => s.sticker_id)}
          onBackHome={() => setScreen('home')}
        />
      )}

      {screen === 'parent' && (
        <ParentDashboardScreen
          profile={profile}
          progress={progress}
          memoryItems={memory_items}
          pronunciationLogs={pronunciation_logs}
          unlockedStickers={unlocked_stickers.map((s) => s.sticker_id)}
          aiStatus={ai_status}
          onUpdateProfile={(p) => setGameState((prev) => (prev ? { ...prev, profile: p } : prev))}
          onBackHome={() => setScreen('home')}
        />
      )}

      {showCustomizer && (
        <CharacterCustomizerModal
          profile={profile}
          onSave={handleSaveProfile}
          onClose={() => setShowCustomizer(false)}
        />
      )}

      {celebration && (
        <MissionCelebrationModal
          explorerName={profile.name}
          characterName={profile.character_name}
          missionTitle={celebration.missionTitle}
          nextLevelLabel={celebration.nextLevelLabel}
          starsEarned={celebration.starsEarned}
          newlyUnlockedStickers={celebration.stickers}
          onReplay={() => setCelebration(null)}
          onNextAdventure={() => {
            setCelebration(null);
            const wIdx = WORLDS.findIndex((w) => w.id === activeWorld);
            const curWorld = WORLDS[wIdx];
            if (curWorld && activeMissionIdx + 1 < curWorld.missions.length) {
              setActiveMissionIdx(activeMissionIdx + 1);
            } else if (WORLDS[wIdx + 1]) {
              setActiveWorld(WORLDS[wIdx + 1].id);
              setActiveMissionIdx(0);
            } else {
              setScreen('map');
            }
          }}
        />
      )}
    </>
  );
}

export default App;
