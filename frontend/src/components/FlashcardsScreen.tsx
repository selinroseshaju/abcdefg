import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Volume2, Download, Plus, Upload, RotateCw, BookOpen } from 'lucide-react';
import { FlashcardDeck, Profile } from '../types/game';
import { addCardApi, createDeckApi, fetchDecks, importCardsApi, reviewCardApi } from '../services/api';
import { PictureDecks } from './PictureDecks';
import { PictureCardArt } from './PictureCardArt';
import { MeadowBackdrop } from './MeadowBackdrop';
import { soundEngine } from '../audio/soundEngine';

interface FlashcardsScreenProps {
  profile: Profile;
  onBackHome: () => void;
}

export const FlashcardsScreen: React.FC<FlashcardsScreenProps> = ({ profile, onBackHome }) => {
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [selectedDeck, setSelectedDeck] = useState<FlashcardDeck | null>(null);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [autoRead, setAutoRead] = useState(true);

  // Create Deck / Card / Import state
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTopic, setNewTopic] = useState('Custom');
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [importText, setImportText] = useState('');
  const [importFormat, setImportFormat] = useState<'csv' | 'json'>('csv');
  const [statusMsg, setStatusMsg] = useState('');

  const loadDecks = async () => {
    try {
      const data = await fetchDecks();
      setDecks(data);
      if (selectedDeck) {
        const refreshed = data.find((d) => d.id === selectedDeck.id) || null;
        setSelectedDeck(refreshed);
      }
    } catch {
      setStatusMsg('Could not load decks from backend.');
    }
  };

  useEffect(() => {
    loadDecks();
  }, []);

  const currentCard = selectedDeck?.cards[cardIdx];

  const readCardAloud = (card = currentCard, showBack = flipped) => {
    if (!card) return;
    soundEngine.markUserInteraction();
    soundEngine.setSettings({ muted: false, voice_enabled: true });
    const spoken = showBack
      ? `${card.front}. ${card.back}`
      : card.pronunciation_text || card.front;
    soundEngine.speak(spoken, 'isa');
  };

  const handleRateCard = async (quality: number) => {
    if (!currentCard || !selectedDeck) return;
    soundEngine.playSfx(quality >= 4 ? 'coin' : 'click');
    await reviewCardApi(currentCard.id, quality).catch(() => {});
    const nextIdx = (cardIdx + 1) % selectedDeck.cards.length;
    setFlipped(false);
    setCardIdx(nextIdx);
    if (autoRead && selectedDeck.cards[nextIdx]) {
      readCardAloud(selectedDeck.cards[nextIdx], false);
    }
    loadDecks();
  };

  const handleCreateDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await createDeckApi({
      title: newTitle.trim(),
      topic: newTopic.trim() || 'Custom',
      description: `Created by ${profile.name}`,
      cards: newFront && newBack ? [{ front: newFront, back: newBack, pronunciation_text: newFront }] : [],
    });
    setNewTitle('');
    setNewFront('');
    setNewBack('');
    setShowCreate(false);
    setStatusMsg('New flashcard deck created!');
    loadDecks();
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeck || !newFront.trim() || !newBack.trim()) return;
    await addCardApi(selectedDeck.id, {
      front: newFront.trim(),
      back: newBack.trim(),
      pronunciation_text: newFront.trim(),
    });
    setNewFront('');
    setNewBack('');
    setStatusMsg('Added flashcard to deck!');
    loadDecks();
  };

  const handleImport = async () => {
    if (!importText.trim()) return;
    const res = await importCardsApi({
      deck_title: newTitle.trim() || 'Imported Wonder Deck',
      topic: newTopic.trim() || 'Imported',
      format: importFormat,
      content: importText,
    });
    setImportText('');
    setStatusMsg(`Imported ${res.imported_count} cards successfully!`);
    loadDecks();
  };

  return (
    <div className="min-h-screen relative pb-14">
      <MeadowBackdrop softOverlay />
      <div className="relative z-20">
      <header className="max-w-6xl mx-auto px-5 pt-5 pb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => {
            soundEngine.playSfx('click');
            if (selectedDeck) {
              setSelectedDeck(null);
            } else {
              onBackHome();
            }
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white font-extrabold text-slate-800 shadow cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {selectedDeck ? 'All Decks' : 'Back to Meadow'}
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreate((v) => !v)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-sm shadow cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create / Import Deck
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-5">
        {statusMsg && (
          <div className="mb-4 px-4 py-2.5 rounded-2xl bg-emerald-100 text-emerald-900 font-bold text-sm">
            {statusMsg}
          </div>
        )}

        {!selectedDeck && <PictureDecks />}

        {showCreate && (
          <div className="rounded-3xl bg-white p-6 shadow-xl mb-6 grid md:grid-cols-2 gap-6">
            <form onSubmit={handleCreateDeck} className="space-y-3">
              <h3 className="font-display text-xl font-bold text-slate-900">Create Custom Deck</h3>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Deck Title (e.g. Space Explorers)"
                className="w-full px-4 py-2 rounded-xl border border-slate-200 font-bold text-sm"
                required
              />
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="Topic (e.g. Science)"
                className="w-full px-4 py-2 rounded-xl border border-slate-200 font-bold text-sm"
              />
              <input
                type="text"
                value={newFront}
                onChange={(e) => setNewFront(e.target.value)}
                placeholder="First Card Front (e.g. Mars)"
                className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={newBack}
                onChange={(e) => setNewBack(e.target.value)}
                placeholder="First Card Back (e.g. The Red Planet!)"
                className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-indigo-600 text-white font-bold text-sm cursor-pointer"
              >
                Create Deck
              </button>
            </form>

            <div className="space-y-3">
              <h3 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
                <Upload className="w-5 h-5 text-sky-600" />
                Import CSV or JSON Cards
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setImportFormat('csv')}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    importFormat === 'csv' ? 'bg-sky-600 text-white' : 'bg-slate-100'
                  }`}
                >
                  CSV (front,back)
                </button>
                <button
                  onClick={() => setImportFormat('json')}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    importFormat === 'json' ? 'bg-sky-600 text-white' : 'bg-slate-100'
                  }`}
                >
                  JSON Array
                </button>
              </div>
              <textarea
                rows={4}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder={
                  importFormat === 'csv'
                    ? 'Star,Shining ball of light in space\nMoon,Earth’s bright night neighbour'
                    : '[{"front":"Star","back":"Shining ball of light"}]'
                }
                className="w-full p-3 rounded-xl border border-slate-200 text-xs font-mono"
              />
              <button
                onClick={handleImport}
                className="px-5 py-2.5 rounded-full bg-sky-600 text-white font-bold text-sm cursor-pointer"
              >
                Import Deck
              </button>
            </div>
          </div>
        )}

        {!selectedDeck ? (
          <>
            <div className="rounded-3xl bg-white/90 p-6 shadow-xl mb-6">
              <h1 className="font-display text-3xl font-bold text-slate-900">
                Flashcard Library &amp; Anki Exporter
              </h1>
              <p className="text-slate-600 font-semibold mt-1">
                Review 9 premade decks with spoken audio &amp; spaced repetition, create your own, or export genuine{' '}
                <code className="bg-slate-100 px-1.5 py-0.5 rounded">.apkg</code> Anki decks!
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {decks.map((deck) => (
                <div
                  key={deck.id}
                  className="rounded-3xl bg-white p-5 shadow-lg border-2 border-white flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-3 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold">
                        {deck.topic}
                      </span>
                      <span className="text-xs font-bold text-slate-500">{deck.card_count} cards</span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900">{deck.title}</h2>
                    <p className="text-xs text-slate-600 mt-1">{deck.description}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        soundEngine.playSfx('click');
                        setSelectedDeck(deck);
                        setCardIdx(0);
                        setFlipped(false);
                      }}
                      className="flex-1 py-2.5 px-4 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <BookOpen className="w-4 h-4" />
                      Study Deck
                    </button>

                    <a
                      href={`/api/flashcards/decks/${deck.id}/export-apkg`}
                      download={`${deck.slug}.apkg`}
                      className="py-2.5 px-3.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs flex items-center gap-1"
                      title="Export Anki .apkg"
                    >
                      <Download className="w-3.5 h-3.5" />
                      .apkg
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {selectedDeck.title} ({cardIdx + 1}/{selectedDeck.cards.length})
              </h2>
              <a
                href={`/api/flashcards/decks/${selectedDeck.id}/export-apkg`}
                download={`${selectedDeck.slug}.apkg`}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-slate-800 font-bold text-xs shadow"
              >
                <Download className="w-4 h-4" /> Export Anki (.apkg)
              </a>
            </div>

            {currentCard ? (
              <motion.div
                onClick={() => {
                  soundEngine.playSfx('click');
                  const nextFlip = !flipped;
                  setFlipped(nextFlip);
                  if (autoRead) readCardAloud(currentCard, nextFlip);
                }}
                whileTap={{ scale: 0.98 }}
                className="rounded-[2rem] bg-white p-10 shadow-2xl border-4 border-indigo-200 text-center cursor-pointer min-h-[270px] flex flex-col items-center justify-center"
              >
                <span className="text-xs font-extrabold uppercase text-indigo-500 mb-3 flex items-center gap-1">
                  <RotateCw className="w-3.5 h-3.5" />
                  {flipped ? 'Answer / Meaning' : 'Tap card to flip'}
                </span>
                <div className="mb-3">
                  <PictureCardArt
                    name={currentCard.image_hint || currentCard.front}
                    size={120}
                  />
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
                  {flipped ? currentCard.back : currentCard.front}
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      readCardAloud(currentCard, flipped);
                    }}
                    className="flex items-center gap-2 px-6 py-3 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-sm shadow-md cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" />
                    Read Aloud
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      readCardAloud(currentCard, true);
                    }}
                    className="flex items-center gap-2 px-5 py-3 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-sm cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    Read Full Card
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAutoRead((v) => !v);
                    }}
                    className={`px-4 py-3 rounded-full text-xs font-extrabold cursor-pointer ${
                      autoRead ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Auto-Read: {autoRead ? 'ON' : 'OFF'}
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="rounded-3xl bg-white p-8 text-center font-bold">No cards in this deck yet.</div>
            )}

            {currentCard && (
              <div className="mt-5 flex justify-center gap-3">
                <button
                  onClick={() => handleRateCard(1)}
                  className="px-5 py-3 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-800 font-extrabold cursor-pointer"
                >
                  Again (Soon)
                </button>
                <button
                  onClick={() => handleRateCard(3)}
                  className="px-5 py-3 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold cursor-pointer"
                >
                  Good
                </button>
                <button
                  onClick={() => handleRateCard(5)}
                  className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold cursor-pointer"
                >
                  Easy!
                </button>
              </div>
            )}

            {/* Quick Add Card inside Deck */}
            <form onSubmit={handleAddCard} className="mt-8 rounded-3xl bg-white/90 p-5 shadow flex flex-wrap gap-2">
              <input
                type="text"
                value={newFront}
                onChange={(e) => setNewFront(e.target.value)}
                placeholder="New card front..."
                className="flex-1 min-w-[140px] px-3.5 py-2 rounded-full border border-slate-200 text-sm"
                required
              />
              <input
                type="text"
                value={newBack}
                onChange={(e) => setNewBack(e.target.value)}
                placeholder="New card back..."
                className="flex-1 min-w-[160px] px-3.5 py-2 rounded-full border border-slate-200 text-sm"
                required
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-indigo-600 text-white font-bold text-sm cursor-pointer"
              >
                + Add Card
              </button>
            </form>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};
