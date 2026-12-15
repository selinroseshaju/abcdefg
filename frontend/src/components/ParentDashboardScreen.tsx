import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck, Volume2, Clock, Award, BookOpen, AlertCircle } from 'lucide-react';
import { AIStatus, MemoryItem, MissionProgressItem, Profile, PronunciationLog } from '../types/game';
import { WORLDS } from '../data/worlds';
import { updateAudioSettings } from '../services/api';
import { MeadowBackdrop } from './MeadowBackdrop';
import { soundEngine } from '../audio/soundEngine';

interface ParentDashboardScreenProps {
  profile: Profile;
  progress: MissionProgressItem[];
  memoryItems: MemoryItem[];
  pronunciationLogs: PronunciationLog[];
  unlockedStickers: string[];
  aiStatus: AIStatus;
  onUpdateProfile: (p: Profile) => void;
  onBackHome: () => void;
}

export const ParentDashboardScreen: React.FC<ParentDashboardScreenProps> = ({
  profile,
  progress,
  memoryItems,
  pronunciationLogs,
  unlockedStickers,
  aiStatus,
  onUpdateProfile,
  onBackHome,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');

  const [musicVol, setMusicVol] = useState(profile.music_volume);
  const [voiceVol, setVoiceVol] = useState(profile.voice_volume);
  const [sfxVol, setSfxVol] = useState(profile.sfx_volume);
  const [muted, setMuted] = useState(profile.muted);
  const [voiceEnabled, setVoiceEnabled] = useState(profile.voice_enabled);
  const [ageGroup, setAgeGroup] = useState(profile.age_group);
  const [savedBanner, setSavedBanner] = useState('');

  const handleSaveSettings = async () => {
    soundEngine.playSfx('click');
    const nextCfg = {
      music_volume: musicVol,
      voice_volume: voiceVol,
      sfx_volume: sfxVol,
      muted,
      voice_enabled: voiceEnabled,
      age_group: ageGroup,
    };
    soundEngine.setSettings(nextCfg);
    try {
      const updated = await updateAudioSettings(profile.id, nextCfg);
      onUpdateProfile(updated);
      setSavedBanner('Parent settings saved!');
      window.setTimeout(() => setSavedBanner(''), 2500);
    } catch {
      onUpdateProfile({ ...profile, ...nextCfg });
      setSavedBanner('Saved locally!');
    }
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4">
        <MeadowBackdrop softOverlay />
        <div className="relative z-20 w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-md p-7 shadow-xl border border-white text-center">
          <ShieldCheck className="w-12 h-12 text-sky-600 mx-auto mb-2" />
          <h1 className="font-display text-2xl font-bold text-slate-900">Parent Zone</h1>
          <p className="text-sm text-slate-600 mt-1 mb-5">
            Enter Parent PIN to view {profile.name}&apos;s progress and privacy settings (default PIN: <strong>1234</strong>).
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput === '1234') {
                setUnlocked(true);
                setPinError('');
              } else {
                setPinError('Incorrect PIN (try 1234).');
              }
            }}
            className="space-y-3"
          >
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter 4-digit PIN..."
              className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 text-center font-bold text-lg"
              autoFocus
            />
            {pinError && <p className="text-xs font-bold text-rose-600">{pinError}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onBackHome}
                className="flex-1 py-3 rounded-full bg-slate-100 font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-full bg-sky-600 text-white font-bold cursor-pointer"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const completedMissions = progress.filter((p) => p.completed).length;
  const completedWorlds = WORLDS.filter((w) => progress.some((p) => p.world_id === w.id && p.completed)).length;
  const dueTopics = memoryItems.filter((m) => m.due || m.struggle_count > 0);
  const mins = Math.max(1, Math.round(profile.learning_time_seconds / 60));

  return (
    <div className="min-h-screen relative pb-14">
      <MeadowBackdrop softOverlay />
      <div className="relative z-20">
      <header className="bg-white/85 backdrop-blur-md border-b border-white/60 px-6 py-4 flex items-center justify-between">
        <button
          onClick={onBackHome}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 font-bold text-sm text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Game
        </button>
        <div className="font-display font-bold text-lg text-slate-900">
          Parent Insights • {profile.name} (Age {profile.age_group})
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
          Voice Privacy Protected
        </span>
      </header>

      <div className="max-w-6xl mx-auto px-5 pt-6 space-y-6">
        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Learning Time', value: `${mins} min`, icon: Clock, color: 'text-sky-600' },
            { label: 'Worlds Explored', value: `${completedWorlds} / 7`, icon: BookOpen, color: 'text-emerald-600' },
            { label: 'Missions Completed', value: `${completedMissions} / 21`, icon: Award, color: 'text-amber-600' },
            { label: 'Stickers Earned', value: `${unlockedStickers.length}`, icon: ShieldCheck, color: 'text-rose-600' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-white p-5 border border-slate-200 shadow-sm">
              <stat.icon className={`w-6 h-6 ${stat.color} mb-2`} />
              <div className="font-display text-2xl font-bold text-slate-900">{stat.value}</div>
              <div className="text-xs font-bold text-slate-500">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Audio, Age & Privacy Controls */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-sky-600" />
              Audio, Age &amp; Privacy Controls
            </h2>

            {savedBanner && (
              <div className="px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
                {savedBanner}
              </div>
            )}

            <div className="space-y-3 text-sm">
              <label className="block">
                <span className="font-bold text-slate-700">Background Music Volume: {Math.round(musicVol * 100)}%</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={musicVol}
                  onChange={(e) => setMusicVol(Number(e.target.value))}
                  className="w-full"
                />
              </label>

              <label className="block">
                <span className="font-bold text-slate-700">Character Voices Volume: {Math.round(voiceVol * 100)}%</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={voiceVol}
                  onChange={(e) => setVoiceVol(Number(e.target.value))}
                  className="w-full"
                />
              </label>

              <label className="block">
                <span className="font-bold text-slate-700">Sound Effects Volume: {Math.round(sfxVol * 100)}%</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={sfxVol}
                  onChange={(e) => setSfxVol(Number(e.target.value))}
                  className="w-full"
                />
              </label>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={muted} onChange={(e) => setMuted(e.target.checked)} />
                  Mute All Audio
                </label>
                <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={voiceEnabled} onChange={(e) => setVoiceEnabled(e.target.checked)} />
                  Allow Voice Interaction
                </label>
              </div>

              <div>
                <span className="block font-bold text-slate-700 mb-1">Age Difficulty</span>
                <select
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-slate-200 font-bold"
                >
                  <option value={4}>Ages 3–4 (Early Starter)</option>
                  <option value={5}>Ages 5–6 (Kindergarten)</option>
                  <option value={7}>Ages 7–8 (Advanced Explorer)</option>
                </select>
              </div>

              <button
                onClick={handleSaveSettings}
                className="px-6 py-2.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>

          {/* Revision & AI Status */}
          <div className="space-y-5">
            <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
              <h2 className="font-display text-xl font-bold text-slate-900 mb-2">Topics Needing Revision</h2>
              {dueTopics.length === 0 ? (
                <p className="text-sm text-slate-500">All Memory Garden concepts are thriving!</p>
              ) : (
                <ul className="space-y-2">
                  {dueTopics.slice(0, 5).map((m) => (
                    <li key={m.concept_id} className="text-sm p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                      <span className="font-extrabold text-amber-900">{m.topic}:</span> {m.prompt}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
              <h2 className="font-display text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-indigo-600" />
                AI &amp; Speech Configuration
              </h2>
              <p className="text-xs text-slate-600 mb-2">
                LLM Mode: <strong>{aiStatus.llm_provider}</strong> • Pronunciation Mode:{' '}
                <strong>{aiStatus.pronunciation_provider}</strong>
              </p>
              <p className="text-xs text-slate-500">{aiStatus.setup_hint}</p>
            </div>
          </div>
        </div>

        {/* Pronunciation Logs (Safe text metrics only, zero audio files exposed) */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
          <h2 className="font-display text-xl font-bold text-slate-900 mb-3">
            Recent Pronunciation Practice (Private Local Metrics)
          </h2>
          {pronunciationLogs.length === 0 ? (
            <p className="text-sm text-slate-500">No voice practice recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-slate-500 border-b">
                  <tr>
                    <th className="py-2">Target Word</th>
                    <th className="py-2">Heard</th>
                    <th className="py-2">Score</th>
                    <th className="py-2">Mode</th>
                    <th className="py-2">Feedback</th>
                  </tr>
                </thead>
                <tbody>
                  {pronunciationLogs.map((log) => (
                    <tr key={log.id} className="border-b border-slate-100">
                      <td className="py-2 font-bold">{log.target_word}</td>
                      <td className="py-2">{log.recognized_text || '—'}</td>
                      <td className="py-2 font-bold">{log.score}%</td>
                      <td className="py-2 text-xs text-slate-500">{log.assessment_mode}</td>
                      <td className="py-2 text-slate-600">{log.feedback}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};
