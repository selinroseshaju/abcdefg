import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Volume2, RotateCcw, SkipForward, Sparkles, MessageCircle } from 'lucide-react';
import { CharacterSprite } from './characters/CharacterSprite';
import { soundEngine } from '../audio/soundEngine';
import { askAiTutorApi, evaluatePronunciationApi } from '../services/api';
import { AIStatus, CharacterId, CharacterMood } from '../types/game';

interface VoiceTeacherWidgetProps {
  profileId: number;
  explorerName: string;
  characterName: string;
  characterId?: CharacterId;
  worldId: string;
  targetWord: string;
  aiStatus: AIStatus;
  onSuccess?: () => void;
  onSkip?: () => void;
}

export const VoiceTeacherWidget: React.FC<VoiceTeacherWidgetProps> = ({
  profileId,
  explorerName,
  characterName,
  characterId = 'milo',
  worldId,
  targetWord,
  aiStatus,
  onSuccess,
  onSkip,
}) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<string>(`Tap the speaker to hear "${targetWord}", then tap Speak!`);
  const [score, setScore] = useState<number | null>(null);
  const [passed, setPassed] = useState(false);
  const [micError, setMicError] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [tutorQuestion, setTutorQuestion] = useState('');
  const [tutorReply, setTutorReply] = useState('');
  const [showTutor, setShowTutor] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const unsub = soundEngine.onSpeakingChange(setSpeaking);
    return () => {
      unsub();
    };
  }, []);

  const teacherMood: CharacterMood = speaking
    ? 'talking'
    : listening
    ? 'thinking'
    : passed
    ? 'dancing'
    : 'happy';

  const playTarget = () => {
    soundEngine.playSfx('boing');
    soundEngine.speak(`Can you say ${targetWord}?`, 'isa');
  };

  const submitTranscript = async (spoken: string, hasAudio: boolean) => {
    setTranscript(spoken);
    try {
      const res = await evaluatePronunciationApi({
        profile_id: profileId,
        target_word: targetWord,
        spoken_transcript: spoken,
        has_audio: hasAudio,
      });
      setScore(res.score);
      setFeedback(res.feedback);
      setPassed(res.passed);
      if (res.passed) {
        soundEngine.playSfx('excellent');
        soundEngine.speak(res.feedback, characterId);
        onSuccess?.();
      } else {
        soundEngine.playSfx('tryAgain');
        soundEngine.speak(res.feedback, characterId);
      }
    } catch {
      const cleanMatch = spoken.toLowerCase().includes(targetWord.toLowerCase());
      const msg = cleanMatch
        ? `Wonderful, ${explorerName}! You said ${targetWord}!`
        : `Almost there, ${explorerName}! Let's say ${targetWord} slowly together.`;
      setScore(cleanMatch ? 95 : 55);
      setPassed(cleanMatch);
      setFeedback(msg);
      soundEngine.speak(msg, characterId);
      if (cleanMatch) onSuccess?.();
    }
  };

  const startMic = async () => {
    setMicError('');
    soundEngine.playSfx('mic');
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicError('Speech recognition is unavailable in this browser. Use the practice box below!');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      setMicError('Microphone permission was denied. You can still type or tap "Say It Together" below!');
      return;
    }

    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListening(true);
    setFeedback(`Listening carefully, ${explorerName}... say "${targetWord}"!`);

    rec.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      setListening(false);
      submitTranscript(spoken, true);
    };
    rec.onerror = () => {
      setListening(false);
      setMicError('Could not catch your voice clearly — try again or use the tap option below!');
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  const askTutor = async () => {
    if (!tutorQuestion.trim()) return;
    soundEngine.playSfx('click');
    try {
      const res = await askAiTutorApi({
        profile_id: profileId,
        world_id: worldId,
        explorer_name: explorerName,
        character_name: characterName,
        question: tutorQuestion,
        context: `Practicing word: ${targetWord}`,
      });
      setTutorReply(`${res.reply} [${res.mode === 'demo' ? 'Demo Mode' : res.mode}]`);
      soundEngine.speak(res.reply, characterId);
      setTutorQuestion('');
    } catch {
      setTutorReply(`Hi ${explorerName}! Tap the speaker to hear "${targetWord}" and try repeating it!`);
    }
  };

  return (
    <div className="rounded-3xl bg-white/95 backdrop-blur-md border-4 border-sky-200 p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row items-center gap-4 mb-3">
        {/* Animated Talking Person Teacher (mouth-sync + sound wave ripples!) */}
        <div className="relative flex items-center justify-center shrink-0">
          {speaking && (
            <motion.div
              animate={{ scale: [1, 1.25, 1], opacity: [0.7, 0, 0.7] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              className="absolute inset-0 rounded-full border-4 border-sky-400"
            />
          )}
          <CharacterSprite
            character="isa"
            mood={teacherMood}
            speaking={speaking}
            size={104}
            label={speaking ? 'Talking...' : listening ? 'Listening...' : 'Teacher ISA'}
            onClick={playTarget}
          />
        </div>

        <div className="flex-1 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span className="font-hero text-slate-800 text-lg sm:text-xl">
                Voice Teacher: Say &ldquo;{targetWord}&rdquo;
              </span>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-700">
              {aiStatus.pronunciation_configured ? 'Azure Phoneme Scoring' : 'Demo Transcript Match'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
        <button
          onClick={playTarget}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-bold shadow-sm transition cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
          Listen
        </button>

        <button
          onClick={startMic}
          disabled={listening}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-white shadow-sm transition cursor-pointer ${
            listening ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500 hover:bg-emerald-600'
          }`}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          {listening ? 'Listening...' : 'Speak Now'}
        </button>

        <button
          onClick={() => {
            setTranscript('');
            setScore(null);
            setPassed(false);
            setFeedback(`Let's try "${targetWord}" together, ${explorerName}!`);
            playTarget();
          }}
          className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Retry
        </button>

        {onSkip && (
          <button
            onClick={() => {
              soundEngine.playSfx('click');
              onSkip();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
            Skip
          </button>
        )}

        <button
          onClick={() => setShowTutor((v) => !v)}
          className="ml-auto flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-violet-100 hover:bg-violet-200 text-violet-700 font-bold text-sm transition cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          Ask {characterName}
        </button>
          </div>

          <div className="mt-3 p-3 rounded-2xl bg-sky-50 border border-sky-100 text-sm">
            <p className={`font-bold ${passed ? 'text-emerald-700' : 'text-slate-700'}`}>{feedback}</p>
            {transcript && (
              <p className="text-xs text-slate-500 mt-1">
                Heard: &ldquo;{transcript}&rdquo; {score !== null && `• Similarity: ${score}%`}
              </p>
            )}
            {micError && <p className="text-xs text-amber-700 font-semibold mt-1">{micError}</p>}
          </div>

          {/* Tap Multiple-Choice Word Practice (zero typing for ages 3-5!) */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              onClick={() => submitTranscript(targetWord, false)}
              className="px-5 py-2.5 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-extrabold shadow cursor-pointer"
            >
              Tap to Say &ldquo;{targetWord}&rdquo; Together!
            </button>
          </div>
        </div>
      </div>

      {showTutor && (
        <div className="mt-3 pt-3 border-t border-slate-200">
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Give me a clue!', q: 'Give me a fun clue!' },
              { label: 'What sound does it make?', q: 'What sound does it make?' },
              { label: 'Tell me a fun fact!', q: 'Tell me a fun fact!' },
            ].map((item) => (
              <button
                key={item.label}
                onClick={async () => {
                  soundEngine.playSfx('boing');
                  try {
                    const res = await askAiTutorApi({
                      profile_id: profileId,
                      world_id: worldId,
                      explorer_name: explorerName,
                      character_name: characterName,
                      question: item.q,
                      context: `Practicing word: ${targetWord}`,
                    });
                    setTutorReply(res.reply);
                    soundEngine.speak(res.reply, 'isa');
                  } catch {
                    const fallback = `Hi ${explorerName}! Tap Listen to hear ${targetWord} and say it with me!`;
                    setTutorReply(fallback);
                    soundEngine.speak(fallback, 'isa');
                  }
                }}
                className="px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-bold cursor-pointer shadow"
              >
                {item.label}
              </button>
            ))}
          </div>
          {tutorReply && (
            <p className="mt-2.5 text-sm font-bold text-violet-900 bg-violet-50 p-3 rounded-2xl">
              {tutorReply}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
