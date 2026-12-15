import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Check } from 'lucide-react';
import { AVATAR_OPTIONS, FAVORITE_COLORS, STICKERS } from '../data/worlds';
import { Profile } from '../types/game';
import { CharacterSprite } from './characters/CharacterSprite';
import { soundEngine } from '../audio/soundEngine';

interface CharacterCustomizerModalProps {
  profile: Profile;
  onSave: (data: {
    name: string;
    character_name: string;
    avatar: string;
    favorite_color: string;
    pet_sticker: string;
    age_group: number;
  }) => Promise<void>;
  onClose: () => void;
}

export const CharacterCustomizerModal: React.FC<CharacterCustomizerModalProps> = ({
  profile,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(profile.name);
  const [characterName, setCharacterName] = useState(profile.character_name || 'Milo');
  const [avatar, setAvatar] = useState(profile.avatar);
  const [favoriteColor, setFavoriteColor] = useState(profile.favorite_color);
  const [petSticker, setPetSticker] = useState(profile.pet_sticker);
  const [ageGroup, setAgeGroup] = useState(profile.age_group);
  const [saving, setSaving] = useState(false);

  const creatureStickers = STICKERS.filter((s) => s.category === 'creature').slice(0, 6);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    soundEngine.playSfx('reward');
    const cleanName = name.trim() || 'Isa';
    const cleanChar = characterName.trim() || 'Milo';
    await onSave({
      name: cleanName,
      character_name: cleanChar,
      avatar,
      favorite_color: favoriteColor,
      pet_sticker: petSticker,
      age_group: ageGroup,
    });
    soundEngine.speak(`Yay! Welcome ${cleanName}! ${cleanChar} is ready to explore with you!`, 'milo');
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-2xl rounded-[2rem] bg-white shadow-2xl border-4 border-sky-200 p-6 sm:p-8 relative my-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
          aria-label="Close customizer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-5">
          <CharacterSprite character="milo" mood="excited" size={92} accentColor={favoriteColor} />
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-xs font-extrabold mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              EXPLORER PROFILE
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Customize Your Adventure!
            </h2>
            <p className="text-sm text-slate-600">
              Tell us your name so Learn with ISA &amp; your companion personalize the whole kingdom for you!
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-extrabold text-slate-700 mb-1.5">
                What is your name?
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Isa, Maya, Aarav..."
                maxLength={24}
                required
                className="w-full px-4 py-3 rounded-2xl border-2 border-sky-200 focus:border-sky-500 focus:outline-none text-base font-bold"
              />
            </div>

            <div>
              <label className="block text-sm font-extrabold text-slate-700 mb-1.5">
                Your Magical Companion&apos;s Name
              </label>
              <input
                type="text"
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                placeholder="e.g. Milo, Sparky..."
                maxLength={24}
                required
                className="w-full px-4 py-3 rounded-2xl border-2 border-indigo-200 focus:border-indigo-500 focus:outline-none text-base font-bold"
              />
              <button
                type="button"
                onClick={() => setCharacterName(`${name.trim() || 'Isa'}'s Milo`)}
                className="mt-1 text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                Use &ldquo;{name.trim() || 'Isa'}&apos;s Milo&rdquo;
              </button>
            </div>
          </div>

          {/* Avatar Choices */}
          <div>
            <label className="block text-sm font-extrabold text-slate-700 mb-2">Choose Explorer Style</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('click');
                    setAvatar(opt.id);
                  }}
                  className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer ${
                    avatar === opt.id
                      ? 'border-sky-500 bg-sky-50 shadow-md scale-[1.02]'
                      : 'border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <div
                    className="w-9 h-9 rounded-full mb-2 flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: opt.color }}
                  >
                    {opt.label[0]}
                  </div>
                  <div className="font-bold text-xs text-slate-900">{opt.label}</div>
                  <div className="text-[11px] text-slate-500">{opt.hat}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Favorite Color */}
          <div>
            <label className="block text-sm font-extrabold text-slate-700 mb-2">Pick Your Favourite Colour</label>
            <div className="flex flex-wrap gap-3">
              {FAVORITE_COLORS.map((col) => (
                <button
                  key={col.hex}
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('click');
                    setFavoriteColor(col.hex);
                  }}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-full border-2 transition cursor-pointer"
                  style={{
                    borderColor: favoriteColor === col.hex ? col.hex : '#e2e8f0',
                    backgroundColor: favoriteColor === col.hex ? `${col.hex}22` : '#fff',
                  }}
                >
                  <span className="w-5 h-5 rounded-full shadow-inner" style={{ backgroundColor: col.hex }} />
                  <span className="text-xs font-extrabold text-slate-800">{col.name}</span>
                  {favoriteColor === col.hex && <Check className="w-3.5 h-3.5 text-slate-800" />}
                </button>
              ))}
            </div>
          </div>

          {/* Pet Sticker + Age */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-extrabold text-slate-700 mb-2">Companion Pet Buddy</label>
              <div className="flex flex-wrap gap-2">
                {creatureStickers.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playSfx('sticker');
                      setPetSticker(st.id);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer transition ${
                      petSticker === st.id
                        ? 'border-amber-400 bg-amber-50 text-amber-900'
                        : 'border-slate-200 text-slate-700 hover:border-amber-200'
                    }`}
                  >
                    {st.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-extrabold text-slate-700 mb-2">Explorer Age Level</label>
              <div className="flex gap-2">
                {[
                  { age: 4, label: '3–4 yrs' },
                  { age: 5, label: '5–6 yrs' },
                  { age: 7, label: '7–8 yrs' },
                ].map((lvl) => (
                  <button
                    key={lvl.age}
                    type="button"
                    onClick={() => setAgeGroup(lvl.age)}
                    className={`flex-1 py-2.5 rounded-2xl text-xs font-extrabold border-2 cursor-pointer transition ${
                      ageGroup === lvl.age
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:brightness-105 text-white font-display font-bold text-lg shadow-lg cursor-pointer transition"
          >
            {saving ? 'Saving Magic...' : 'Save & Continue Adventure'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};
