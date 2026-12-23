import {
  observarSesion,
  iniciarSesionPadre,
  cerrarSesionPadre,
  guardarEstadoFamilia,
  escucharEstadoFamilia
} from './supabase';
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Lock, Volume2, VolumeX, Star, Award, BookOpen, Home, Sparkles,
  Check, RefreshCw, Printer, Settings, Shield, Cloud, Download,
  Trash2, ChevronLeft, ChevronRight, Pause, Play, Mic, MicOff,
  HelpCircle, Heart, Sun, Moon, Clock, Calendar, BarChart3,
  Layers, PenTool, MessageCircle, Smile, ArrowRight, Eye, CheckCircle2,
  AlertCircle, X, Plus, Minus, UserCheck, FileText, Gift
} from 'lucide-react';

// ============================================================================
// 1. CONSTANTES, ESTILOS GLOBALES, FUENTES Y REGLAS @media print
// ============================================================================

const STORAGE_KEY = 'luli_aventura_leer_v1';

const COLORS = {
  cream: '#FFF9F2',
  mint: '#DFF7EC',
  peach: '#FFE8D6',
  sky: '#E0F2FE',
  lavender: '#EDE9FE',
  caramel: '#C68B59',
  caramelDark: '#9C6639',
  text: '#3B3142',
  textMuted: '#6B5E75',
  accent: '#F59E0B',
  rose: '#FBCFE8',
};

const DAYS_OF_WEEK = [
  { id: 1, label: 'Lun', full: 'Lunes' },
  { id: 2, label: 'Mar', full: 'Martes' },
  { id: 3, label: 'Mié', full: 'Miércoles' },
  { id: 4, label: 'Jue', full: 'Jueves' },
  { id: 5, label: 'Vie', full: 'Viernes' },
  { id: 6, label: 'Sáb', full: 'Sábado' },
  { id: 0, label: 'Dom', full: 'Domingo' },
];

const PHONEME_DATA = {
  a: { letter: 'A', soundText: 'aaa', name: 'a', tip: 'Vocal abierta y suave.' },
  e: { letter: 'E', soundText: 'eee', name: 'e', tip: 'Vocal media, sonrisa suave.' },
  i: { letter: 'I', soundText: 'iii', name: 'i', tip: 'Vocal cerrada, como una risita.' },
  o: { letter: 'O', soundText: 'ooo', name: 'o', tip: 'Vocal redonda.' },
  u: { letter: 'U', soundText: 'uuu', name: 'u', tip: 'Vocal como un besito.' },
  m: { letter: 'M', soundText: 'mmm', name: 'eme', tip: 'Cierra los labios y zumba suavemente: "mmm", sin decir "eme".' },
  p: { letter: 'P', soundText: 'p', name: 'pe', tip: 'Sonido explosivo cortito: junta los labios y suelta un soplito, sin agregar "e".' },
  s: { letter: 'S', soundText: 'sss', name: 'ese', tip: 'Como una serpiente suave: "sss", sin decir "ese".' },
  l: { letter: 'L', soundText: 'lll', name: 'ele', tip: 'Lengua detrás de los dientes de arriba: "lll".' },
  t: { letter: 'T', soundText: 't', name: 'te', tip: 'Golpecito suave con la punta de la lengua, sin decir "te".' },
  n: { letter: 'N', soundText: 'nnn', name: 'ene', tip: 'Deja salir el sonido por la nariz: "nnn".' },
  d: { letter: 'D', soundText: 'd', name: 'de', tip: 'Lengua suavemente entre los dientes, vibración cortita.' },
  f: { letter: 'F', soundText: 'fff', name: 'efe', tip: 'Soplito suave con dientes superiores sobre labio inferior: "fff".' },
  b: { letter: 'B', soundText: 'b', name: 'be', tip: 'Labios juntos con vibración suave, sin decir "be".' },
  c: { letter: 'C', soundText: 'k', name: 'ce', tip: 'Sonido suave de garganta /k/ (como en casa, queso).' },
  g: { letter: 'G', soundText: 'g', name: 'ge', tip: 'Sonido suave de garganta /g/ (como en gato, guiso).' },
  r: { letter: 'R', soundText: 'rrr', name: 'erre', tip: 'Vibración suave con la lengua: "rrr".' },
  ch: { letter: 'CH', soundText: 'ch', name: 'che', tip: 'Como un estornudo suave o tren: "chhh" (chullo, choclo).' },
  ll: { letter: 'LL', soundText: 'll', name: 'elle', tip: 'Sonido suave palatal (llama, lluvia).' },
  qu: { letter: 'QU', soundText: 'k', name: 'cu', tip: 'Siempre acompaña a la E o I con sonido /k/ (queso).' },
  gu: { letter: 'GU', soundText: 'g', name: 'ge u', tip: 'Sonido suave /g/ antes de E o I (guiso).' },
};

const WORLDS = [
  { id: 1, key: 'sonidos', title: 'Bosque de los Sonidos', stage: 'Etapa 1', pillar: 'Conciencia fonológica', emoji: '🌳', bg: '#DFF7EC', border: '#86EFAC', desc: 'Escucha, rima y aplaude sílabas' },
  { id: 2, key: 'letras', title: 'Aldea de las Letras', stage: 'Etapa 2', pillar: 'Fonética', emoji: '🏡', bg: '#FFE8D6', border: '#FDBA74', desc: 'Sonidos puros y letras de lija' },
  { id: 3, key: 'silabas', title: 'Castillo de las Sílabas', stage: 'Etapa 3', pillar: 'Fonética', emoji: '🏰', bg: '#E0F2FE', border: '#7DD3FC', desc: 'Une consonantes y vocales' },
  { id: 4, key: 'palabras', title: 'Jardín de las Palabras', stage: 'Etapa 4', pillar: 'Fluidez', emoji: '🌻', bg: '#FEF9C3', border: '#FDE047', desc: 'Lee, decodifica y forma palabras' },
  { id: 5, key: 'oraciones', title: 'Biblioteca Mágica', stage: 'Etapa 5', pillar: 'Vocabulario', emoji: '📚', bg: '#EDE9FE', border: '#C4B5FD', desc: 'Arma y comprende oraciones' },
  { id: 6, key: 'cuentos', title: 'Reino de los Cuentos', stage: 'Etapa 6', pillar: 'Comprensión', emoji: '👑', bg: '#FCE7F3', border: '#F9A8D4', desc: 'Lee cuentos cortos con Luli' },
];

const ACCESSORIES = [
  { id: 'mochila', name: 'Mochila hoja', emoji: '🎒', cost: 0, desc: 'Regalo de bienvenida' },
  { id: 'sombrero', name: 'Sombrero explorador', emoji: '👒', cost: 5, desc: 'Al ganar 5 estrellas' },
  { id: 'bufanda', name: 'Bufanda arcoíris', emoji: '🧣', cost: 10, desc: 'Al ganar 10 estrellas' },
  { id: 'lentes', name: 'Lentes redondos', emoji: '👓', cost: 16, desc: 'Al ganar 16 estrellas' },
  { id: 'corona', name: 'Corona de flores', emoji: '🌸', cost: 24, desc: 'Al ganar 24 estrellas' },
  { id: 'capa', name: 'Capa estelar', emoji: '✨', cost: 35, desc: 'Al ganar 35 estrellas' },
];

const ROOM_DECOR = [
  { id: 'lampara', name: 'Lámpara de estrellas', emoji: '🏮', cost: 6 },
  { id: 'maceta', name: 'Maceta feliz', emoji: '🪴', cost: 9 },
  { id: 'alfombra', name: 'Alfombra pastel', emoji: '🧶', cost: 14 },
  { id: 'biblioteca', name: 'Estante de cuentos', emoji: '📚', cost: 20 },
  { id: 'peluche', name: 'Llama de peluche', emoji: '🦙', cost: 28 },
  { id: 'ventana', name: 'Ventana al bosque', emoji: '🪟', cost: 32 },
];

const STORIES = [
  {
    id: 'cuento_1',
    title: 'Luli y la Luna',
    emoji: '🌙',
    sentences: [
      'Luli sale a mirar la luna.',
      'La luna brilla en el cielo azul.',
      'Su mamá le trae una manta tibia.',
      'Luli sonríe y dice: ¡buenas noches, luna!',
    ],
    question: '¿Quién le trae una manta tibia a Luli?',
    options: ['Su mamá', 'Un pato', 'Un sapo'],
    answer: 'Su mamá',
    sequence: ['Luli sale a mirar la luna.', 'Su mamá le trae una manta tibia.', 'Luli dice buenas noches.'],
  },
  {
    id: 'cuento_2',
    title: 'El paseo del pato',
    emoji: '🦆',
    sentences: [
      'Un pato camina cerca de la casa.',
      'En la mesa hay una palta rica.',
      'Luli comparte su merienda con papá.',
      'Todos escuchan el río sonar.',
    ],
    question: '¿Qué fruta rica hay en la mesa?',
    options: ['Una palta', 'Un choclo', 'Un queso'],
    answer: 'Una palta',
    sequence: ['El pato camina cerca de la casa.', 'En la mesa hay una palta.', 'Luli comparte con papá.'],
  },
  {
    id: 'cuento_3',
    title: 'La llama y el chullo',
    emoji: '🦙',
    sentences: [
      'En la sierra vive una llama suave.',
      'El viento sopla frío en la mañana.',
      'Fátima le teje un chullo de colores.',
      'La llama salta alegre con su amigo.',
    ],
    question: '¿Qué le teje Fátima a la llama?',
    options: ['Un chullo', 'Un zapato', 'Una mesa'],
    answer: 'Un chullo',
    sequence: ['El viento sopla frío.', 'Fátima teje un chullo.', 'La llama salta alegre.'],
  },
];

const INITIAL_SKILLS = [
  // Etapa 1: Conciencia fonológica
  { id: 'son_ambientales', stage: 1, pillar: 'Conciencia fonológica', label: 'Sonidos del entorno', mode: 'auditivo' },
  { id: 'son_iniciales', stage: 1, pillar: 'Conciencia fonológica', label: 'Sonidos iniciales', mode: 'auditivo' },
  { id: 'rimas', stage: 1, pillar: 'Conciencia fonológica', label: 'Rimas sencillas', mode: 'auditivo' },
  { id: 'silabas_conteo', stage: 1, pillar: 'Conciencia fonológica', label: 'Separar palabras en sílabas', mode: 'auditivo' },
  // Etapa 2: Letras y fonética
  { id: 'vocales', stage: 2, pillar: 'Fonética', label: 'Vocales A E I O U', mode: 'fonetico' },
  { id: 'mayus_minus', stage: 2, pillar: 'Fonética', label: 'Mayúsculas y minúsculas', mode: 'visual' },
  { id: 'grafema_fonema', stage: 2, pillar: 'Fonética', label: 'Asociación letra-sonido', mode: 'fonetico' },
  { id: 'discrim_visual', stage: 2, pillar: 'Fonética', label: 'Diferenciar b/d, p/q, m/n', mode: 'visual' },
  { id: 'trazo_lija', stage: 2, pillar: 'Fonética', label: 'Trazos Montessori (lija)', mode: 'motriz' },
  // Etapa 3: Sílabas
  { id: 'comb_cv', stage: 3, pillar: 'Fonética', label: 'Combinar consonante + vocal', mode: 'decodificacion' },
  { id: 'silabas_directas', stage: 3, pillar: 'Fonética', label: 'Sílabas directas (ma, pe, si...)', mode: 'decodificacion' },
  { id: 'silabas_complejas', stage: 3, pillar: 'Fluidez', label: 'Sílabas inversas, trabadas y dígrafos', mode: 'decodificacion' },
  // Etapa 4: Palabras
  { id: 'palabras_sencillas', stage: 4, pillar: 'Fluidez', label: 'Lectura de palabras sencillas', mode: 'decodificacion' },
  { id: 'pseudopalabras', stage: 4, pillar: 'Fluidez', label: 'Decodificación de palabras nuevas', mode: 'decodificacion' },
  { id: 'alfabeto_movil', stage: 4, pillar: 'Vocabulario', label: 'Construir palabras (Alfabeto Móvil)', mode: 'construccion' },
  // Etapa 5: Oraciones
  { id: 'oraciones_imagen', stage: 5, pillar: 'Vocabulario', label: 'Asociar oración con imagen', mode: 'comprension' },
  { id: 'ordenar_oracion', stage: 5, pillar: 'Comprensión', label: 'Ordenar palabras en una frase', mode: 'construccion' },
  // Etapa 6: Cuentos
  { id: 'comprension_cuentos', stage: 6, pillar: 'Comprensión', label: 'Comprensión de cuentos cortos', mode: 'comprension' },
  { id: 'secuencia_narrativa', stage: 6, pillar: 'Comprensión', label: 'Ordenar secuencias (1-2-3)', mode: 'comprension' },
];

const INITIAL_OFFSCREEN_MISSIONS = [
  { id: 'mis_m', stage: 2, title: 'Exploradora de la M', text: 'Busca 3 objetos en casa que empiecen con el sonido /mmm/ (mesa, mamá, manzana...).', completed: false, dateCompleted: null },
  { id: 'mis_arena', stage: 2, title: 'Bandeja mágica Montessori', text: 'Dibuja con tu dedo una vocal o consonante en una bandeja con harina, sal o arena.', completed: false, dateCompleted: null },
  { id: 'mis_silabas', stage: 3, title: 'Sílabas magnéticas', text: 'Forma MA, ME, MI, MO, MU usando letras imantadas o recortadas en la mesa.', completed: false, dateCompleted: null },
  { id: 'mis_envases', stage: 4, title: 'Detective de letras en casa', text: 'Encuentra letras conocidas en envases de la cocina o carteles al caminar.', completed: false, dateCompleted: null },
  { id: 'mis_dibujo', stage: 4, title: 'Dibuja tu palabra', text: 'Elige una palabra aprendida hoy (luna, pato, palta) y dibújala en una hoja.', completed: false, dateCompleted: null },
  { id: 'mis_cuento', stage: 6, title: 'Lectura compartida', text: 'Lee un cuento en papel junto a mamá o papá antes de dormir.', completed: false, dateCompleted: null },
];

const DEFAULT_STATE = {
  schemaVersion: 1,
  onboarded: false,
  consent: {
    dataAccepted: false,
    voiceAccepted: false,
    acceptedAt: null,
  },
  child: {
    name: 'Fátima',
    age: 5,
    stars: 0,
    xp: 0,
    equippedAccessories: ['mochila'],
    unlockedAccessories: ['mochila'],
    unlockedDecor: [],
    completedStories: [],
  },
  parents: [
    { id: 'papa', role: 'Papá', name: 'Andrés', email: 'andres@familia.pe', pin: '1234' },
    { id: 'mama', role: 'Mamá', name: 'Cinthya', email: 'cinthya@familia.pe', pin: '5678' },
  ],
  settings: {
    maxSessionMinutes: 12,
    allowedDays: [1, 2, 3, 4, 5],
    allowedStart: '07:00',
    allowedEnd: '20:30',
    difficultyMode: 'auto', // 'auto' | 'refuerzo' | 'gradual'
    manualUnlockedWorlds: [], // empty = progressive by mastery
    customPhonemeAudio: {}, // { m: 'https://...' }
  },
  diagnostic: {
    completed: false,
    partCompleted: 0, // 0, 1, 2, 3
    results: {},
  },
  skills: INITIAL_SKILLS.reduce((acc, s) => {
    acc[s.id] = {
      status: 'en_aprendizaje', // 'en_aprendizaje' | 'en_consolidacion' | 'dominada'
      independentCorrect: 0,
      assistedCorrect: 0,
      errorCount: 0,
      consecutiveErrors: 0,
      recurringDifficulty: false,
      sessionIdsPassed: [],
      activityTypesPassed: [],
      lastPracticed: null,
      nextReviewAt: null,
    };
    return acc;
  }, {}),
  sessions: [], // { id, date, durationSeconds, worldId, itemsCompleted, independent, assisted, errors, summary }
  missions: INITIAL_OFFSCREEN_MISSIONS,
  auditLog: [], // { id, parentName, action, timestamp }
  supabase: {
    url: '',
    anonKey: '',
    familyId: 'familia-fatima',
    lastSyncedAt: null,
  },
  syncQueue: [],
};

// ============================================================================
// 2. MOTOR DE AUDIO (WEB SPEECH API + WEB AUDIO API SUAVE)
// ============================================================================

const useAudioEngine = (customPhonemeAudio = {}) => {
  const [muted, setMuted] = useState(false);
  const audioCtxRef = useRef(null);

  const getCtx = useCallback(async () => {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtxRef.current = new Ctx();
    }
    const ctx = audioCtxRef.current;
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    return ctx;
  }, []);

  const playTone = useCallback(async (type = 'correct') => {
    if (muted) return;
    try {
      const ctx = await getCtx();
      if (!ctx) return;
      const now = ctx.currentTime + 0.02;

      if (type === 'correct') {
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.08);
          gain.gain.setValueAtTime(0.001, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.4);
        });
      } else if (type === 'retry') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.linearRampToValueAtTime(240, now + 0.18);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === 'tap') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'rain') {
        const bufferSize = Math.floor(ctx.sampleRate * 0.9);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1200;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
      } else if (type === 'bell') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.05);
      } else if (type === 'drum') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.25);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.32);
      } else if (type === 'wind') {
        const bufferSize = Math.floor(ctx.sampleRate * 1.0);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.3;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(350, now);
        filter.frequency.linearRampToValueAtTime(850, now + 0.5);
        filter.frequency.linearRampToValueAtTime(300, now + 1.0);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
      }
    } catch (e) {
      console.error('Error en playTone:', e);
    }
  }, [muted, getCtx]);

  const speak = useCallback((text, rate = 0.88) => {
    if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang === 'es-PE') ||
        voices.find((v) => v.lang === 'es-419') ||
        voices.find((v) => v.lang === 'es-MX') ||
        voices.find((v) => v.lang === 'es-US') ||
        voices.find((v) => v.lang.startsWith('es'));
      if (preferred) utter.voice = preferred;
      utter.lang = preferred?.lang || 'es-PE';
      utter.rate = rate;
      utter.pitch = 1.1;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.error('Error en speak:', e);
    }
  }, [muted]);

  const speakPhoneme = useCallback((key, mode = 'sound') => {
    if (muted) return;
    const k = key.toLowerCase();
    if (mode === 'sound' && customPhonemeAudio[k]) {
      const audio = new Audio(customPhonemeAudio[k]);
      audio.play().catch((e) => console.error('Error en audio custom:', e));
      return;
    }
    const info = PHONEME_DATA[k];
    if (!info) {
      speak(key, 0.8);
      return;
    }
    speak(mode === 'sound' ? info.soundText : `la letra ${info.name}`, 0.78);
  }, [muted, customPhonemeAudio, speak]);

  return { muted, setMuted, playTone, speak, speakPhoneme };
};

// ============================================================================
// 3. UTILIDAD DE SIMILITUD FONÉTICA PERUANA (RECONOCIMIENTO DE VOZ)
// ============================================================================

const normalizeSpanish = (str = '') =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/v/g, 'b')
    .replace(/z/g, 's')
    .replace(/ce/g, 'se')
    .replace(/ci/g, 'si')
    .replace(/ll/g, 'y')
    .replace(/[^a-z0-9\s]/g, '')
    .trim();

const isPhoneticMatch = (spoken, target) => {
  const s = normalizeSpanish(spoken);
  const t = normalizeSpanish(target);
  if (!s) return false;
  return s === t || s.includes(t) || t.includes(s);
};

// ============================================================================
// 4. PERSONAJE ORIGINAL LULI (CAPIBARA BEBÉ KAWAII SVG)
// ============================================================================

const LuliCharacter = ({
  mood = 'welcome',
  accessories = ['mochila'],
  size = 150,
  onClick,
}) => {
  const has = (id) => accessories.includes(id);

  const animClass =
    mood === 'celebrate'
      ? 'animate-bounce'
      : mood === 'welcome'
      ? 'luli-float'
      : mood === 'surprised'
      ? 'luli-tilt'
      : '';

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center justify-center select-none ${onClick ? 'cursor-pointer' : ''} ${animClass}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md">
        {/* Capa estelar (atrás) */}
        {has('capa') && (
          <path
            d="M45 120 Q100 100 155 120 L175 182 Q100 198 25 182 Z"
            fill="#8B5CF6"
            stroke="#6D28D9"
            strokeWidth="3"
          />
        )}
        {has('capa') && (
          <>
            <circle cx="52" cy="158" r="3" fill="#FDE047" />
            <circle cx="148" cy="162" r="3" fill="#FDE047" />
            <circle cx="100" cy="176" r="2.5" fill="#FDE047" />
          </>
        )}

        {/* Mochila verde hoja */}
        {has('mochila') && (
          <g>
            <rect x="44" y="114" width="32" height="44" rx="12" fill="#4ADE80" stroke="#16A34A" strokeWidth="3" />
            <path d="M52 126 Q60 118 68 126" fill="none" stroke="#166534" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* Cuerpo gordito capibara */}
        <ellipse cx="100" cy="142" rx="48" ry="42" fill="#C68B59" stroke="#8C5830" strokeWidth="3" />
        {/* Pancita suave */}
        <ellipse cx="100" cy="148" rx="30" ry="26" fill="#E8C39E" />

        {/* Patitas */}
        <ellipse cx="72" cy="177" rx="14" ry="9" fill="#9C6639" />
        <ellipse cx="128" cy="177" rx="14" ry="9" fill="#9C6639" />

        {/* Bracito saludando */}
        <g className={mood === 'welcome' || mood === 'goodbye' ? 'luli-wave' : ''} style={{ transformOrigin: '142px 132px' }}>
          <ellipse cx="146" cy="134" rx="12" ry="16" transform="rotate(-25 146 134)" fill="#C68B59" stroke="#8C5830" strokeWidth="3" />
        </g>

        {/* Bufanda arcoíris */}
        {has('bufanda') && (
          <g>
            <path d="M58 112 Q100 128 142 112 Q144 124 100 134 Q56 124 58 112 Z" fill="#FB7185" />
            <path d="M62 116 Q100 128 138 116" fill="none" stroke="#FDE047" strokeWidth="4" />
            <path d="M64 121 Q100 132 136 121" fill="none" stroke="#38BDF8" strokeWidth="4" />
            <rect x="115" y="122" width="14" height="28" rx="6" fill="#FB7185" />
          </g>
        )}

        {/* Orejitas redondas */}
        <circle cx="62" cy="54" r="14" fill="#9C6639" stroke="#784622" strokeWidth="3" />
        <circle cx="62" cy="55" r="7" fill="#E8C39E" />
        <circle cx="138" cy="54" r="14" fill="#9C6639" stroke="#784622" strokeWidth="3" />
        <circle cx="138" cy="55" r="7" fill="#E8C39E" />

        {/* Cabeza */}
        <ellipse cx="100" cy="84" rx="54" ry="42" fill="#C68B59" stroke="#8C5830" strokeWidth="3" />

        {/* Hocico tierno */}
        <ellipse cx="100" cy="96" rx="22" ry="15" fill="#B07446" />
        <ellipse cx="93" cy="92" rx="3" ry="2.2" fill="#4A2E1A" />
        <ellipse cx="107" cy="92" rx="3" ry="2.2" fill="#4A2E1A" />

        {/* Boca según emoción */}
        {mood === 'happy' || mood === 'celebrate' ? (
          <path d="M90 100 Q100 110 110 100" fill="none" stroke="#4A2E1A" strokeWidth="3" strokeLinecap="round" />
        ) : mood === 'surprised' ? (
          <circle cx="100" cy="102" r="5" fill="#4A2E1A" />
        ) : mood === 'encourage' ? (
          <path d="M92 101 Q100 106 108 101" fill="none" stroke="#4A2E1A" strokeWidth="2.8" strokeLinecap="round" />
        ) : mood === 'goodbye' ? (
          <path d="M93 102 Q100 107 107 102" fill="none" stroke="#4A2E1A" strokeWidth="2.8" strokeLinecap="round" />
        ) : (
          <path d="M94 100 Q100 105 106 100" fill="none" stroke="#4A2E1A" strokeWidth="2.8" strokeLinecap="round" />
        )}

        {/* Mejillas sonrojadas */}
        <ellipse cx="64" cy="92" rx="9" ry="5.5" fill="#FDA4AF" opacity="0.7" />
        <ellipse cx="136" cy="92" rx="9" ry="5.5" fill="#FDA4AF" opacity="0.7" />

        {/* Ojos según emoción */}
        {mood === 'happy' || mood === 'celebrate' ? (
          <>
            <path d="M70 76 Q78 68 86 76" fill="none" stroke="#3B3142" strokeWidth="4" strokeLinecap="round" />
            <path d="M114 76 Q122 68 130 76" fill="none" stroke="#3B3142" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : mood === 'goodbye' ? (
          <>
            <path d="M70 78 Q78 82 86 78" fill="none" stroke="#3B3142" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M114 78 Q122 82 130 78" fill="none" stroke="#3B3142" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="78" cy="76" r={mood === 'surprised' ? 8 : 6.5} fill="#3B3142" />
            <circle cx="75.5" cy="73.5" r="2.3" fill="#FFF" />
            <circle cx="122" cy="76" r={mood === 'surprised' ? 8 : 6.5} fill="#3B3142" />
            <circle cx="119.5" cy="73.5" r="2.3" fill="#FFF" />
          </>
        )}

        {/* Lentes redondos */}
        {has('lentes') && (
          <g>
            <circle cx="78" cy="76" r="13" fill="rgba(255,255,255,0.22)" stroke="#3B3142" strokeWidth="3" />
            <circle cx="122" cy="76" r="13" fill="rgba(255,255,255,0.22)" stroke="#3B3142" strokeWidth="3" />
            <line x1="91" y1="76" x2="109" y2="76" stroke="#3B3142" strokeWidth="3" />
          </g>
        )}

        {/* Hojita exploradora (si no tiene sombrero/corona) */}
        {!has('sombrero') && !has('corona') && (
          <g transform="translate(100,40)">
            <path d="M0 6 Q-14 -14 4 -18 Q18 -10 0 6 Z" fill="#4ADE80" stroke="#16A34A" strokeWidth="2.5" />
          </g>
        )}

        {/* Sombrero explorador */}
        {has('sombrero') && (
          <g>
            <ellipse cx="100" cy="48" rx="46" ry="10" fill="#D4A373" stroke="#8C5830" strokeWidth="3" />
            <path d="M70 48 Q75 18 100 18 Q125 18 130 48 Z" fill="#E6B88A" stroke="#8C5830" strokeWidth="3" />
            <rect x="71" y="38" width="58" height="7" rx="3" fill="#4ADE80" />
          </g>
        )}

        {/* Corona de flores */}
        {has('corona') && (
          <g>
            <path d="M64 46 Q100 34 136 46" fill="none" stroke="#4ADE80" strokeWidth="5" strokeLinecap="round" />
            <circle cx="74" cy="42" r="7" fill="#F472B6" />
            <circle cx="74" cy="42" r="2.5" fill="#FDE047" />
            <circle cx="100" cy="36" r="8" fill="#FBBF24" />
            <circle cx="100" cy="36" r="3" fill="#FFF" />
            <circle cx="126" cy="42" r="7" fill="#A78BFA" />
            <circle cx="126" cy="42" r="2.5" fill="#FDE047" />
          </g>
        )}

        {/* Estrellitas de celebración */}
        {mood === 'celebrate' && (
          <g>
            <text x="18" y="45" fontSize="22">✨</text>
            <text x="160" y="50" fontSize="22">⭐</text>
            <text x="26" y="110" fontSize="18">🌟</text>
          </g>
        )}
      </svg>
    </div>
  );
};

// ============================================================================
// 5. LETRAS DE LIJA VIRTUALES MONTESSORI (CANVAS TÁCTIL)
// ============================================================================

const SandpaperLetterCanvas = ({ letter = 'M', onComplete }) => {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [points, setPoints] = useState(0);
  const [done, setDone] = useState(false);

  const drawGuide = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Textura suave color arena/lija pastel
    ctx.fillStyle = '#FFF3E4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Letra guía punteada grande
    ctx.font = 'bold 170px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(198, 139, 89, 0.25)';
    ctx.fillText(letter, canvas.width / 2, canvas.height / 2 + 8);
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#C68B59';
    ctx.strokeText(letter, canvas.width / 2, canvas.height / 2 + 8);
    ctx.setLineDash([]);
  }, [letter]);

  useEffect(() => {
    drawGuide();
    setPoints(0);
    setDone(false);
  }, [letter, drawGuide]);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const start = (e) => {
    e.preventDefault();
    setDrawing(true);
    const { x, y } = getPos(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const move = (e) => {
    if (!drawing) return;
    e.preventDefault();
    const { x, y } = getPos(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    setPoints((p) => {
      const next = p + 1;
      if (next >= 28 && !done) {
        setDone(true);
      }
      return next;
    });
  };

  const end = () => setDrawing(false);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <p className="text-sm text-[#6B5E75] font-semibold">
        Pasa tu dedito sobre la letra <span className="text-[#9C6639] font-bold text-lg">{letter}</span>
      </p>
      <div className="relative w-full max-w-[260px] rounded-3xl overflow-hidden border-4 border-[#FDBA74] shadow-inner touch-none">
        <canvas
          ref={canvasRef}
          width={260}
          height={230}
          className="w-full h-auto block cursor-crosshair"
          onMouseDown={start}
          onMouseMove={move}
          onMouseUp={end}
          onMouseLeave={end}
          onTouchStart={start}
          onTouchMove={move}
          onTouchEnd={end}
        />
        {done && (
          <div className="absolute top-2 right-2 bg-emerald-500 text-white rounded-full p-1.5 shadow">
            <Check size={18} />
          </div>
        )}
      </div>
      <div className="flex gap-2 w-full max-w-[260px]">
        <button
          onClick={() => {
            drawGuide();
            setPoints(0);
            setDone(false);
          }}
          className="flex-1 py-3 rounded-2xl bg-[#FFE8D6] text-[#9C6639] font-bold text-sm active:scale-95 transition"
        >
          Borrar
        </button>
        <button
          onClick={() => onComplete && onComplete(done)}
          className={`flex-1 py-3 rounded-2xl font-bold text-sm active:scale-95 transition ${
            done ? 'bg-emerald-500 text-white shadow-md' : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {done ? '¡Listo! ✨' : 'Terminé'}
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// 6. BANCO DE ACTIVIDADES PEDAGÓGICAS (6 ETAPAS + DIAGNÓSTICO)
// ============================================================================

const DIAGNOSTIC_ITEMS = [
  { id: 'd1', part: 1, skillId: 'mayus_minus', type: 'diag_visual', prompt: 'Toca la letra minúscula de M', audio: 'Toca la letra eme minúscula', options: ['m', 'n', 'w'], answer: 'm' },
  { id: 'd2', part: 1, skillId: 'grafema_fonema', type: 'diag_phonetic', prompt: '¿Cuál suena /sss/?', audio: 'Toca la letra que suena sss', sound: 's', options: ['S', 'M', 'P'], answer: 'S' },
  { id: 'd3', part: 1, skillId: 'son_iniciales', type: 'diag_audio', prompt: '¿Con qué sonido empieza PATO?', audio: '¿Con qué sonido empieza pato?', options: ['/p/ P', '/l/ L', '/m/ M'], answer: '/p/ P' },
  { id: 'd4', part: 2, skillId: 'comb_cv', type: 'diag_syllable', prompt: 'Si juntamos /m/ + /a/, ¿qué dice?', audio: 'Si juntamos mmm y a, ¿qué sílaba se forma?', options: ['MA', 'MO', 'PA'], answer: 'MA' },
  { id: 'd5', part: 2, skillId: 'silabas_directas', type: 'diag_syllable', prompt: '¿Dónde dice LU?', audio: 'Toca donde dice lu', options: ['LU', 'LA', 'MU'], answer: 'LU' },
  { id: 'd6', part: 2, skillId: 'palabras_sencillas', type: 'diag_word', prompt: 'Lee y toca la palabra MESA', audio: '¿Cuál dice mesa?', options: ['MESA', 'MAPA', 'LUNA'], answer: 'MESA' },
  { id: 'd7', part: 3, skillId: 'pseudopalabras', type: 'diag_decode', prompt: 'Palabra mágica nueva: ¿qué dice?', audio: 'Esta es una palabra inventada. Escucha: mepa. Toca mepa.', options: ['mepa', 'pato', 'sopa'], answer: 'mepa', isPseudo: true },
  { id: 'd8', part: 3, skillId: 'oraciones_imagen', type: 'diag_comp', prompt: 'Lee: "El gato come palta"', audio: 'El gato come palta. ¿Quién come palta?', options: ['🐱 Gato', '🐶 Perro', '🦆 Pato'], answer: '🐱 Gato' },
];

const WORLD_EXERCISES = {
  1: [
    { id: 'w1_1', skillId: 'son_ambientales', type: 'ambient', prompt: 'Escucha este sonido del bosque. ¿Qué es?', soundTone: 'rain', options: ['🌧️ Lluvia', '🔔 Campana', '🥁 Tambor'], answer: '🌧️ Lluvia' },
    { id: 'w1_2', skillId: 'son_ambientales', type: 'ambient', prompt: 'Escucha otra vez. ¿Qué suena?', soundTone: 'drum', options: ['🥁 Tambor', '🌬️ Viento', '🌧️ Lluvia'], answer: '🥁 Tambor' },
    { id: 'w1_3', skillId: 'son_iniciales', type: 'initial', prompt: '¿Cuál empieza con el mismo sonido que MAMÁ?', audio: '¿Cuál empieza igual que mamá?', options: ['🪑 Mesa', '🌙 Luna', '☀️ Sol'], answer: '🪑 Mesa' },
    { id: 'w1_4', skillId: 'rimas', type: 'rhyme', prompt: '¿Qué palabra rima con GATO?', audio: '¿Qué palabra rima con gato?', options: ['🦆 Pato', '🏠 Casa', '🍇 Uva'], answer: '🦆 Pato' },
    { id: 'w1_5', skillId: 'silabas_conteo', type: 'syllable_count', prompt: '¿Cuántas palmadas tiene PE-LO-TA?', audio: 'Aplaude conmigo: pe, lo, ta. ¿Cuántas sílabas tiene?', options: ['2', '3', '4'], answer: '3' },
  ],
  2: [
    { id: 'w2_1', skillId: 'vocales', type: 'vowel', prompt: '¿Qué vocal inicia la palabra OSO?', audio: '¿Qué vocal inicia oso?', sound: 'o', options: ['O', 'A', 'U'], answer: 'O' },
    { id: 'w2_2', skillId: 'grafema_fonema', type: 'phoneme', prompt: 'Toca la letra que suena /mmm/', audio: 'Toca la letra que suena mmm', sound: 'm', options: ['M', 'S', 'L'], answer: 'M' },
    { id: 'w2_3', skillId: 'discrim_visual', type: 'visual', prompt: 'Encuentra todas las letras iguales a "b"', audio: 'Toca la letra b minúscula, con la pancita a la derecha', options: ['b', 'd', 'p'], answer: 'b' },
    { id: 'w2_4', skillId: 'trazo_lija', type: 'sandpaper', letter: 'M', prompt: 'Traza la letra de lija Montessori: M', audio: 'Pasa tu dedito sobre la letra eme' },
    { id: 'w2_5', skillId: 'trazo_lija', type: 'sandpaper', letter: 'S', prompt: 'Traza la letra de lija Montessori: S', audio: 'Pasa tu dedito sobre la letra ese' },
  ],
  3: [
    { id: 'w3_1', skillId: 'comb_cv', type: 'combine', prompt: 'Une /p/ + /a/. ¿Qué sílaba nace?', audio: 'Juntamos p y a. ¿Qué dice?', options: ['PA', 'PE', 'MA'], answer: 'PA' },
    { id: 'w3_2', skillId: 'silabas_directas', type: 'direct_syllable', prompt: 'Toca la sílaba MI', audio: 'Toca donde dice mi', options: ['MI', 'ME', 'LI'], answer: 'MI' },
    { id: 'w3_3', skillId: 'silabas_directas', type: 'direct_syllable', prompt: '¿Con qué sílaba empieza LUNA?', audio: '¿Con qué sílaba empieza luna?', options: ['LU', 'LA', 'SU'], answer: 'LU' },
    { id: 'w3_4', skillId: 'silabas_complejas', type: 'complex_syllable', prompt: 'Dígrafo CH: ¿cómo empieza CHOCLO?', audio: '¿Con qué sílaba empieza choclo?', options: ['CHO', 'CHA', 'SO'], answer: 'CHO' },
    { id: 'w3_5', skillId: 'silabas_complejas', type: 'complex_syllable', prompt: '¿Qué sílaba ves en PAL-TA?', audio: 'Toca la sílaba inversa al o pal', options: ['PAL', 'PLA', 'PA'], answer: 'PAL' },
  ],
  4: [
    { id: 'w4_1', skillId: 'palabras_sencillas', type: 'word_match', prompt: 'Toca la palabra para 🌙', audio: '¿Cuál dice luna?', options: ['LUNA', 'MESA', 'PATO'], answer: 'LUNA', readAloudTarget: 'luna' },
    { id: 'w4_2', skillId: 'pseudopalabras', type: 'pseudo', prompt: 'Decodifica esta palabra inventada: "luso"', audio: 'Palabra inventada: luso. Tócala.', options: ['luso', 'casa', 'sapo'], answer: 'luso', isPseudo: true, readAloudTarget: 'luso' },
    { id: 'w4_3', skillId: 'alfabeto_movil', type: 'movable_alphabet', prompt: 'Forma la palabra CASA con letras móviles', audio: 'Toca las letras en orden para formar casa', targetWord: 'CASA', tiles: ['A', 'C', 'S', 'A'] },
    { id: 'w4_4', skillId: 'alfabeto_movil', type: 'movable_alphabet', prompt: 'Forma la palabra PATO con letras móviles', audio: 'Toca las letras en orden para formar pato', targetWord: 'PATO', tiles: ['T', 'P', 'O', 'A'] },
  ],
  5: [
    { id: 'w5_1', skillId: 'oraciones_imagen', type: 'sentence_match', prompt: 'Lee: "La familia ama la casa"', audio: 'La familia ama la casa. ¿Qué dibujo corresponde?', options: ['👨‍👩‍👧🏠', '🐱🥛', '🌙⭐'], answer: '👨‍👩‍👧🏠', readAloudTarget: 'la familia ama la casa' },
    { id: 'w5_2', skillId: 'ordenar_oracion', type: 'order_sentence', prompt: 'Ordena la frase: "Mamá lee hoy"', audio: 'Toca las palabras en orden: mamá lee hoy', targetWords: ['Mamá', 'lee', 'hoy'], tiles: ['hoy', 'Mamá', 'lee'] },
    { id: 'w5_3', skillId: 'oraciones_imagen', type: 'sentence_match', prompt: 'Lee: "Luli come palta"', audio: 'Luli come palta. ¿Quién come palta?', options: ['Luli', 'Un carro', 'Una nube'], answer: 'Luli', readAloudTarget: 'luli come palta' },
  ],
  6: [
    { id: 'w6_1', skillId: 'comprension_cuentos', type: 'story', storyId: 'cuento_1' },
    { id: 'w6_2', skillId: 'comprension_cuentos', type: 'story', storyId: 'cuento_2' },
    { id: 'w6_3', skillId: 'comprension_cuentos', type: 'story', storyId: 'cuento_3' },
  ],
};

// ============================================================================
// 7. COMPONENTE PRINCIPAL
// ============================================================================

export default function App() {
  const [usuarioPadre, setUsuarioPadre] = useState(null);
  const [cargandoAuth, setCargandoAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorLogin, setErrorLogin] = useState('');

  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_STATE, ...parsed };
      }
    } catch (e) {}
    return DEFAULT_STATE;
  });

  useEffect(() => {
    const unsubAuth = observarSesion((user) => {
      setUsuarioPadre(user);
      setCargandoAuth(false);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!usuarioPadre) return;
    const unsubDb = escucharEstadoFamilia((datosNube) => {
      setState((prev) => ({ ...prev, ...datosNube }));
    });
    return () => unsubDb();
  }, [usuarioPadre]);

  const [view, setView] = useState('home'); // 'home' | 'diagnostic' | 'world' | 'room' | 'missions' | 'goodbye' | 'parent_login' | 'parent_panel' | 'print_view' | 'break'
  const [activeWorldId, setActiveWorldId] = useState(null);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [luliMood, setLuliMood] = useState('welcome');
  const [luliMessage, setLuliMessage] = useState('¡Hola, Fátima! ¿Lista para nuestra aventura?');
  const [feedback, setFeedback] = useState(null); // { type: 'ok' | 'retry', text }
  const [isAssisted, setIsAssisted] = useState(false);

  // Alfabeto móvil / ordenar oración
  const [builtTiles, setBuiltTiles] = useState([]);

  // Cuentos
  const [storyStep, setStoryStep] = useState('read'); // 'read' | 'question' | 'sequence'
  const [storySentenceIdx, setStorySentenceIdx] = useState(0);
  const [storySeqPicked, setStorySeqPicked] = useState([]);

  // Reconocimiento de voz opcional
  const [listening, setListening] = useState(false);
  const [speechResult, setSpeechResult] = useState(null);

  // Sesión y temporizador saludable
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(state.settings.maxSessionMinutes * 60);
  const [sessionStats, setSessionStats] = useState({ items: 0, independent: 0, assisted: 0, errors: 0, worldId: null });

  // Panel Parental
  const [selectedParentId, setSelectedParentId] = useState('papa');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeParent, setActiveParent] = useState(null);
  const [parentTab, setParentTab] = useState('resumen');
  const [skillFilter, setSkillFilter] = useState('todas');
  const [printDoc, setPrintDoc] = useState({ type: 'trazo', letter: 'M' });
  const [syncStatus, setSyncStatus] = useState(null);

  // Onboarding
  const [obStep, setObStep] = useState(1);
  const [obChildName, setObChildName] = useState('Fátima');
  const [obPapaName, setObPapaName] = useState('Andrés');
  const [obPapaPin, setObPapaPin] = useState('1234');
  const [obMamaName, setObMamaName] = useState('Cinthya');
  const [obMamaPin, setObMamaPin] = useState('5678');
  const [obDataConsent, setObDataConsent] = useState(true);
  const [obVoiceConsent, setObVoiceConsent] = useState(true);
  const [obMinutes, setObMinutes] = useState(12);

  const audio = useAudioEngine(state.settings.customPhonemeAudio);

  // Persistencia localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }, [state]);
  useEffect(() => {
    if (!usuarioPadre) return;
    guardarEstadoFamilia(state);
  }, [state, usuarioPadre]);
  
  // Cargar Google Fonts Fredoka y Nunito + reglas @media print y animaciones
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@500;600;700;800&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  // Temporizador de sesión saludable
  useEffect(() => {
    if (!sessionActive || view === 'break' || view === 'parent_panel' || view === 'print_view') return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          finishSession(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [sessionActive, view]);

  const logAudit = (action) => {
    const entry = {
      id: Date.now().toString(),
      parentName: activeParent ? `${activeParent.role} – ${activeParent.name}` : 'Sistema',
      action,
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      auditLog: [entry, ...prev.auditLog].slice(0, 40),
      syncQueue: [...prev.syncQueue, { type: 'audit', payload: entry }],
    }));
  };

  // Algoritmo de desbloqueo de mundos
  const isWorldUnlocked = (worldId) => {
    if (worldId === 1) return true;
    if (state.settings.manualUnlockedWorlds.includes(worldId)) return true;
    const prevSkills = INITIAL_SKILLS.filter((s) => s.stage === worldId - 1);
    const masteredOrConsolidating = prevSkills.filter((s) => {
      const st = state.skills[s.id]?.status;
      return st === 'dominada' || st === 'en_consolidacion';
    }).length;
    return masteredOrConsolidating >= Math.max(1, prevSkills.length - 1);
  };

  // Algoritmo adaptativo real (regla estricta de dominio)
  const recordAttempt = (skillId, isCorrect, activityType, assistedFlag) => {
    const now = new Date().toISOString();
    const sid = sessionId || 'sesion_actual';

    setState((prev) => {
      const current = prev.skills[skillId] || {
        status: 'en_aprendizaje',
        independentCorrect: 0,
        assistedCorrect: 0,
        errorCount: 0,
        consecutiveErrors: 0,
        recurringDifficulty: false,
        sessionIdsPassed: [],
        activityTypesPassed: [],
        lastPracticed: null,
        nextReviewAt: null,
      };

      const next = { ...current, lastPracticed: now };
      if (isCorrect) {
        next.consecutiveErrors = 0;
        if (assistedFlag) {
          next.assistedCorrect += 1;
        } else {
          next.independentCorrect += 1;
          if (!next.sessionIdsPassed.includes(sid)) {
            next.sessionIdsPassed = [...next.sessionIdsPassed, sid];
          }
          if (!next.activityTypesPassed.includes(activityType)) {
            next.activityTypesPassed = [...next.activityTypesPassed, activityType];
          }
        }
        // Regla estricta: dominada SOLO si >=3 indep., >=2 tipos distintos y >=2 sesiones distintas
        if (
          next.independentCorrect >= 3 &&
          next.activityTypesPassed.length >= 2 &&
          next.sessionIdsPassed.length >= 2
        ) {
          next.status = 'dominada';
          next.recurringDifficulty = false;
        } else if (next.independentCorrect >= 1 || next.assistedCorrect >= 2) {
          next.status = 'en_consolidacion';
        }
        const daysAhead = next.status === 'dominada' ? 7 : 2;
        next.nextReviewAt = new Date(Date.now() + daysAhead * 86400000).toISOString();
      } else {
        next.errorCount += 1;
        next.consecutiveErrors += 1;
        if (next.errorCount >= 3) {
          next.recurringDifficulty = true;
        }
      }

      const starGain = isCorrect ? (assistedFlag ? 1 : 2) : 0;
      const newStars = prev.child.stars + starGain;
      const newXp = prev.child.xp + (isCorrect ? 10 : 2);

      // Desbloquear accesorios automáticamente por estrellas reales
      const newUnlockedAcc = [...prev.child.unlockedAccessories];
      ACCESSORIES.forEach((acc) => {
        if (newStars >= acc.cost && !newUnlockedAcc.includes(acc.id)) {
          newUnlockedAcc.push(acc.id);
        }
      });

      const newUnlockedDecor = [...prev.child.unlockedDecor];
      ROOM_DECOR.forEach((dec) => {
        if (newStars >= dec.cost && !newUnlockedDecor.includes(dec.id)) {
          newUnlockedDecor.push(dec.id);
        }
      });

      return {
        ...prev,
        skills: { ...prev.skills, [skillId]: next },
        child: {
          ...prev.child,
          stars: newStars,
          xp: newXp,
          unlockedAccessories: newUnlockedAcc,
          unlockedDecor: newUnlockedDecor,
        },
        syncQueue: [...prev.syncQueue, { type: 'attempt', skillId, isCorrect, assistedFlag, at: now }],
      };
    });

    setSessionStats((prev) => ({
      ...prev,
      items: prev.items + 1,
      independent: prev.independent + (isCorrect && !assistedFlag ? 1 : 0),
      assisted: prev.assisted + (isCorrect && assistedFlag ? 1 : 0),
      errors: prev.errors + (!isCorrect ? 1 : 0),
    }));
  };

  const startSession = (targetView, worldId = null) => {
    const nowId = `ses_${Date.now()}`;
    setSessionId(nowId);
    setSessionActive(true);
    setSecondsLeft(state.settings.maxSessionMinutes * 60);
    setSessionStats({ items: 0, independent: 0, assisted: 0, errors: 0, worldId });
    setExerciseIdx(0);
    setBuiltTiles([]);
    setFeedback(null);
    setIsAssisted(false);
    setStoryStep('read');
    setStorySentenceIdx(0);
    setStorySeqPicked([]);
    if (targetView === 'world') setActiveWorldId(worldId);
    setView(targetView);
    audio.playTone('tap');
  };

  const finishSession = (timeEnded = false) => {
    const durationSeconds = Math.max(15, state.settings.maxSessionMinutes * 60 - secondsLeft);
    const newSession = {
      id: sessionId || `ses_${Date.now()}`,
      date: new Date().toISOString(),
      durationSeconds,
      worldId: sessionStats.worldId,
      itemsCompleted: sessionStats.items,
      independent: sessionStats.independent,
      assisted: sessionStats.assisted,
      errors: sessionStats.errors,
    };
    setState((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
      syncQueue: [...prev.syncQueue, { type: 'session', payload: newSession }],
    }));
    setSessionActive(false);
    setLuliMood('goodbye');
    const msg = timeEnded
      ? `¡Qué buen trabajo, ${state.child.name}! Ya terminamos por hoy. ¡Ahora a jugar fuera de la pantalla!`
      : `¡Nos vemos pronto, ${state.child.name}! Gracias por aprender conmigo.`;
    setLuliMessage(msg);
    audio.speak(msg);
    setView('goodbye');
  };

  // Reconocimiento de voz opcional
  const startSpeechCheck = (target) => {
    if (!state.consent.voiceAccepted) {
      setSpeechResult({ ok: false, text: 'Pide a papá o mamá activar el permiso de voz.' });
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setSpeechResult({ ok: null, text: 'Tu navegador no tiene voz activa. Papá o mamá pueden confirmar.' });
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'es-PE';
      rec.interimResults = false;
      rec.maxAlternatives = 2;
      setListening(true);
      setSpeechResult(null);
      rec.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        const ok = isPhoneticMatch(transcript, target);
        setSpeechResult({ ok, text: `Escuché: "${transcript}"` });
        setListening(false);
      };
      rec.onerror = () => {
        setListening(false);
        setSpeechResult({ ok: null, text: 'No pude escucharte bien. ¡Intentemos de nuevo o confirma con mamá/papá!' });
      };
      rec.start();
    } catch (e) {
      setListening(false);
    }
  };

  // Sincronización REST real con Supabase
  const syncWithSupabase = async () => {
    const { url, anonKey, familyId } = state.supabase;
    if (!url || !anonKey) {
      setSyncStatus('Configura la URL y Anon Key de Supabase para sincronizar.');
      return;
    }
    setSyncStatus('Sincronizando...');
    try {
      const cleanUrl = url.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/rest/v1/luli_families?on_conflict=family_id`, {
        method: 'POST',
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          family_id: familyId,
          payload: state,
          updated_at: new Date().toISOString(),
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setState((prev) => ({
        ...prev,
        syncQueue: [],
        supabase: { ...prev.supabase, lastSyncedAt: new Date().toISOString() },
      }));
      setSyncStatus('¡Sincronizado correctamente en la nube!');
    } catch (err) {
      setSyncStatus(`Modo sin conexión activo. Error de red: ${err.message}`);
    }
  };

  // Verificar si estamos dentro de horario/días permitidos
  const todayCheck = useMemo(() => {
    const now = new Date();
    const dayAllowed = state.settings.allowedDays.includes(now.getDay());
    const hhmm = now.toTimeString().slice(0, 5);
    const timeAllowed = hhmm >= state.settings.allowedStart && hhmm <= state.settings.allowedEnd;
    return { dayAllowed, timeAllowed, allowed: dayAllowed && timeAllowed };
  }, [state.settings]);

  // Cálculos de progreso real
  const pillarStats = useMemo(() => {
    const pillars = ['Conciencia fonológica', 'Fonética', 'Fluidez', 'Vocabulario', 'Comprensión'];
    return pillars.map((p) => {
      const list = INITIAL_SKILLS.filter((s) => s.pillar === p);
      const dominated = list.filter((s) => state.skills[s.id]?.status === 'dominada').length;
      const consolidating = list.filter((s) => state.skills[s.id]?.status === 'en_consolidacion').length;
      const pct = Math.round(((dominated * 1 + consolidating * 0.5) / list.length) * 100);
      return { pillar: p, pct, dominated, total: list.length };
    });
  }, [state.skills]);

  const weeklyMinutes = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const mins = state.sessions
        .filter((s) => s.date.slice(0, 10) === key)
        .reduce((acc, s) => acc + Math.round(s.durationSeconds / 60), 0);
      days.push({ label: d.toLocaleDateString('es-PE', { weekday: 'short' }), mins });
    }
    return days;
  }, [state.sessions]);

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ============================================================================
  // 8. PANTALLA DE ONBOARDING INICIAL
  // ============================================================================

    if (cargandoAuth) {
    return (
      <div className="min-h-screen bg-[#FFF9F2] flex items-center justify-center p-6 font-bold text-[#9C6639]">
        Cargando Luli...
      </div>
    );
  }

  if (!usuarioPadre) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF9F2] p-6" style={{ fontFamily: 'Nunito, sans-serif' }}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              setErrorLogin('');
              const { error } = await iniciarSesionPadre(email, password);
              if (error) throw error;
            } catch (err) {
              setErrorLogin(`Error: ${err.code || err.message}`);
            }
          }}
          className="w-full max-w-sm bg-white p-6 rounded-3xl shadow-md space-y-4 border-4 border-[#FFE8D6]"
        >
          <h2 className="text-xl font-bold text-center text-[#9C6639]">Acceso para Papá y Mamá</h2>
          <p className="text-sm text-center text-[#6B5E75]">
            Solo se pide una vez en este celular.
          </p>
          <input
            type="email"
            placeholder="Correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border-2 border-[#E0F2FE] rounded-2xl"
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border-2 border-[#E0F2FE] rounded-2xl"
            required
          />
          {errorLogin && <p className="text-sm text-rose-500 text-center font-bold">{errorLogin}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#4ADE80] text-white font-bold shadow-md"
          >
            Entrar y guardar sesión
          </button>
        </form>
      </div>
    );
  }
  if (!state.onboarded) {
    return (
      <div className="min-h-screen bg-[#FFF9F2] text-[#3B3142] flex flex-col items-center justify-center p-4" style={{ fontFamily: 'Nunito, sans-serif' }}>
        <div className="w-full max-w-md bg-white rounded-[32px] shadow-xl p-6 border-4 border-[#FFE8D6]">
          <div className="flex flex-col items-center text-center mb-4">
            <LuliCharacter mood="welcome" size={120} />
            <h1 className="text-2xl font-bold text-[#9C6639] mt-2" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              LULI – Mi Aventura de Leer
            </h1>
            <p className="text-sm text-[#6B5E75]">Configuración inicial familiar</p>
          </div>

          {obStep === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1">Nombre de la niña</label>
                <input
                  value={obChildName}
                  onChange={(e) => setObChildName(e.target.value)}
                  className="w-full rounded-2xl border-2 border-[#E0F2FE] px-4 py-3 text-base focus:outline-none focus:border-[#7DD3FC]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Papá</label>
                  <input value={obPapaName} onChange={(e) => setObPapaName(e.target.value)} className="w-full rounded-xl border-2 border-[#FFE8D6] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">PIN Papá (4 díg.)</label>
                  <input maxLength={4} value={obPapaPin} onChange={(e) => setObPapaPin(e.target.value.replace(/\D/g, ''))} className="w-full rounded-xl border-2 border-[#FFE8D6] px-3 py-2 text-sm text-center font-bold tracking-widest" />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Mamá</label>
                  <input value={obMamaName} onChange={(e) => setObMamaName(e.target.value)} className="w-full rounded-xl border-2 border-[#EDE9FE] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">PIN Mamá (4 díg.)</label>
                  <input maxLength={4} value={obMamaPin} onChange={(e) => setObMamaPin(e.target.value.replace(/\D/g, ''))} className="w-full rounded-xl border-2 border-[#EDE9FE] px-3 py-2 text-sm text-center font-bold tracking-widest" />
                </div>
              </div>
              <button
                onClick={() => setObStep(2)}
                className="w-full py-3.5 rounded-2xl bg-[#4ADE80] hover:bg-emerald-400 text-white font-bold text-lg shadow-md active:scale-95 transition"
              >
                Continuar
              </button>
            </div>
          )}

          {obStep === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1">Tiempo diario de sesión: {obMinutes} min</label>
                <input
                  type="range"
                  min={5}
                  max={20}
                  value={obMinutes}
                  onChange={(e) => setObMinutes(Number(e.target.value))}
                  className="w-full accent-[#C68B59]"
                />
                <p className="text-xs text-[#6B5E75]">Recomendado AAP: 10–15 minutos, 4–5 días por semana.</p>
              </div>
              <label className="flex items-start gap-3 bg-[#FFF9F2] p-3 rounded-2xl border border-[#FFE8D6] cursor-pointer">
                <input type="checkbox" checked={obDataConsent} onChange={(e) => setObDataConsent(e.target.checked)} className="mt-1 accent-emerald-500" />
                <span className="text-xs leading-relaxed">
                  <strong>Consentimiento parental (Ley N.º 29733 – Perú):</strong> Autorizo el almacenamiento local/familiar del progreso educativo sin anuncios ni terceros.
                </span>
              </label>
              <label className="flex items-start gap-3 bg-[#E0F2FE]/50 p-3 rounded-2xl border border-[#BAE6FD] cursor-pointer">
                <input type="checkbox" checked={obVoiceConsent} onChange={(e) => setObVoiceConsent(e.target.checked)} className="mt-1 accent-sky-500" />
                <span className="text-xs leading-relaxed">
                  <strong>Reconocimiento de voz opcional:</strong> Se procesa localmente y <strong>nunca</strong> se guardan grabaciones infantiles.
                </span>
              </label>
              <button
                disabled={!obDataConsent}
                onClick={() => {
                  setState((prev) => ({
                    ...prev,
                    onboarded: true,
                    child: { ...prev.child, name: obChildName || 'Fátima' },
                    parents: [
                      { ...prev.parents[0], name: obPapaName || 'Andrés', pin: obPapaPin || '1234' },
                      { ...prev.parents[1], name: obMamaName || 'Cinthya', pin: obMamaPin || '5678' },
                    ],
                    settings: { ...prev.settings, maxSessionMinutes: obMinutes },
                    consent: {
                      dataAccepted: obDataConsent,
                      voiceAccepted: obVoiceConsent,
                      acceptedAt: new Date().toISOString(),
                    },
                  }));
                  audio.speak(`¡Hola ${obChildName}! Soy Luli, tu amiga exploradora.`);
                }}
                className="w-full py-3.5 rounded-2xl bg-[#C68B59] text-white font-bold text-lg shadow-md disabled:opacity-50 active:scale-95 transition"
              >
                ¡Empezar con Luli! ✨
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // 9. RENDERIZADO DE ACTIVIDADES (DIAGNÓSTICO Y 6 MUNDOS)
  // ============================================================================

  const renderExerciseCard = (item, isDiagnostic = false) => {
    if (!item) return null;

    // Caso Cuento (Etapa 6)
    if (item.type === 'story') {
      const story = STORIES.find((s) => s.id === item.storyId);
      if (!story) return null;
      return (
        <div className="bg-white rounded-[28px] p-5 shadow-md border-4 border-[#F9A8D4] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-3xl">{story.emoji}</span>
            <h3 className="text-xl font-bold text-[#9D174D]" style={{ fontFamily: 'Fredoka, sans-serif' }}>{story.title}</h3>
            <button onClick={() => audio.speak(story.sentences[storySentenceIdx])} className="p-3 rounded-full bg-[#FCE7F3] text-[#BE185D]">
              <Volume2 size={22} />
            </button>
          </div>

          {storyStep === 'read' && (
            <div className="space-y-3">
              {story.sentences.map((sent, i) => (
                <div
                  key={i}
                  onClick={() => {
                    setStorySentenceIdx(i);
                    audio.speak(sent, 0.85);
                  }}
                  className={`p-3 rounded-2xl text-lg font-semibold cursor-pointer transition ${
                    i === storySentenceIdx ? 'bg-[#FCE7F3] border-2 border-[#F472B6] scale-[1.01]' : 'bg-[#FFF9F2]'
                  }`}
                >
                  {sent}
                </div>
              ))}
              <button
                onClick={() => setStoryStep('question')}
                className="w-full min-h-[60px] rounded-2xl bg-pink-500 text-white font-bold text-lg shadow active:scale-95 transition"
              >
                Responder pregunta ✨
              </button>
            </div>
          )}

          {storyStep === 'question' && (
            <div className="space-y-3">
              <p className="text-lg font-bold text-center">{story.question}</p>
              <div className="grid gap-3">
                {story.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      const ok = opt === story.answer;
                      recordAttempt('comprension_cuentos', ok, 'story_q', isAssisted);
                      if (ok) {
                        audio.playTone('correct');
                        setLuliMood('celebrate');
                        setFeedback({ type: 'ok', text: '¡Muy bien! Lo comprendiste.' });
                        setTimeout(() => {
                          setFeedback(null);
                          setStoryStep('sequence');
                        }, 900);
                      } else {
                        audio.playTone('retry');
                        setLuliMood('encourage');
                        setFeedback({ type: 'retry', text: '¡Buen intento! Escucha la pista.' });
                      }
                    }}
                    className="min-h-[60px] rounded-2xl bg-[#FFF9F2] border-2 border-[#F9A8D4] font-bold text-lg active:scale-95 transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {storyStep === 'sequence' && (
            <div className="space-y-3">
              <p className="text-base font-bold text-center">Ordena qué pasó 1, 2, 3:</p>
              <div className="space-y-2">
                {[...story.sequence].sort().map((line) => {
                  const idx = storySeqPicked.indexOf(line);
                  return (
                    <button
                      key={line}
                      onClick={() => {
                        if (idx !== -1) return;
                        const next = [...storySeqPicked, line];
                        setStorySeqPicked(next);
                        if (next.length === story.sequence.length) {
                          const ok = next.every((v, i) => v === story.sequence[i]);
                          recordAttempt('secuencia_narrativa', ok, 'story_seq', isAssisted);
                          if (ok) {
                            audio.playTone('correct');
                            setState((prev) => ({
                              ...prev,
                              child: {
                                ...prev.child,
                                completedStories: prev.child.completedStories.includes(story.id)
                                  ? prev.child.completedStories
                                  : [...prev.child.completedStories, story.id],
                              },
                            }));
                            setLuliMood('celebrate');
                            setFeedback({ type: 'ok', text: '¡Ganaste este cuento para tu biblioteca!' });
                            setTimeout(() => {
                              setFeedback(null);
                              setStoryStep('read');
                              setStorySeqPicked([]);
                              setExerciseIdx((p) => p + 1);
                            }, 1200);
                          } else {
                            audio.playTone('retry');
                            setStorySeqPicked([]);
                            setFeedback({ type: 'retry', text: 'Casi listo, probemos en otro orden.' });
                          }
                        }
                      }}
                      className={`w-full p-3 rounded-2xl text-left font-semibold border-2 ${
                        idx !== -1 ? 'bg-emerald-50 border-emerald-400' : 'bg-[#FFF9F2] border-[#F9A8D4]'
                      }`}
                    >
                      {idx !== -1 ? `${idx + 1}. ` : ''}{line}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    // Caso Letra de Lija Montessori
    if (item.type === 'sandpaper') {
      return (
        <div className="bg-white rounded-[28px] p-5 shadow-md border-4 border-[#FDBA74] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#9C6639]">{item.prompt}</h3>
            <button onClick={() => audio.speakPhoneme(item.letter, 'sound')} className="p-3 rounded-full bg-[#FFE8D6] text-[#9C6639]">
              <Volume2 size={22} />
            </button>
          </div>
          <SandpaperLetterCanvas
            letter={item.letter}
            onComplete={() => {
              recordAttempt(item.skillId, true, 'sandpaper', isAssisted);
              audio.playTone('correct');
              setLuliMood('celebrate');
              setFeedback({ type: 'ok', text: `¡Hermoso trazo de la ${item.letter}!` });
              setTimeout(() => {
                setFeedback(null);
                setExerciseIdx((p) => p + 1);
              }, 900);
            }}
          />
        </div>
      );
    }

    // Caso Alfabeto Móvil / Ordenar oración
    if (item.type === 'movable_alphabet' || item.type === 'order_sentence') {
      const target = item.targetWord ? item.targetWord.split('') : item.targetWords;
      const isOk = builtTiles.join('|') === target.join('|');
      return (
        <div className="bg-white rounded-[28px] p-5 shadow-md border-4 border-[#FDE047] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold">{item.prompt}</h3>
            <button onClick={() => audio.speak(item.audio || item.prompt)} className="p-3 rounded-full bg-[#FEF9C3]">
              <Volume2 size={22} />
            </button>
          </div>

          <div className="min-h-[64px] bg-[#FFF9F2] rounded-2xl border-2 border-dashed border-[#C68B59] p-3 flex flex-wrap items-center justify-center gap-2">
            {builtTiles.length === 0 ? (
              <span className="text-sm text-[#9C6639]">Toca las fichas abajo</span>
            ) : (
              builtTiles.map((t, i) => (
                <span key={i} className="px-4 py-2 rounded-xl bg-[#4ADE80] text-white font-bold text-xl shadow">{t}</span>
              ))
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {item.tiles.map((tile, i) => (
              <button
                key={i}
                onClick={() => {
                  audio.playTone('tap');
                  setBuiltTiles((prev) => [...prev, tile]);
                }}
                className="min-w-[64px] min-h-[64px] px-4 rounded-2xl bg-[#E0F2FE] border-2 border-[#7DD3FC] font-bold text-2xl active:scale-95 transition"
              >
                {tile}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button onClick={() => setBuiltTiles([])} className="flex-1 py-3 rounded-2xl bg-[#FFE8D6] font-bold text-[#9C6639]">
              Limpiar
            </button>
            <button
              onClick={() => {
                recordAttempt(item.skillId, isOk, item.type, isAssisted);
                if (isOk) {
                  audio.playTone('correct');
                  setLuliMood('celebrate');
                  setFeedback({ type: 'ok', text: '¡Excelente construcción!' });
                  setTimeout(() => {
                    setFeedback(null);
                    setBuiltTiles([]);
                    setIsAssisted(false);
                    setExerciseIdx((p) => p + 1);
                  }, 1000);
                } else {
                  audio.playTone('retry');
                  setLuliMood('encourage');
                  setBuiltTiles([]);
                  setFeedback({ type: 'retry', text: '¡Casi! Escucha e inténtalo otra vez.' });
                }
              }}
              className="flex-1 py-3 rounded-2xl bg-emerald-500 text-white font-bold shadow"
            >
              Comprobar ✓
            </button>
          </div>
        </div>
      );
    }

    // Caso estándar de opción múltiple (con audio fonético y voz opcional)
    return (
      <div className="bg-white rounded-[28px] p-5 shadow-md border-4 border-[#BAE6FD] space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            {item.isPseudo && (
              <span className="inline-block text-[11px] font-bold bg-[#EDE9FE] text-[#6D28D9] px-2.5 py-0.5 rounded-full mb-1">
                Palabra mágica (decodificación)
              </span>
            )}
            <h3 className="text-xl font-bold leading-snug" style={{ fontFamily: 'Fredoka, sans-serif' }}>{item.prompt}</h3>
          </div>
          <button
            onClick={() => {
              if (item.soundTone) audio.playTone(item.soundTone);
              else if (item.sound) audio.speakPhoneme(item.sound, 'sound');
              else audio.speak(item.audio || item.prompt);
            }}
            className="min-w-[52px] min-h-[52px] rounded-full bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center shrink-0 active:scale-95 transition"
            title="Escuchar"
          >
            <Volume2 size={24} />
          </button>
        </div>

        {/* Tooltip fonético discreto para padres */}
        {item.sound && PHONEME_DATA[item.sound] && (
          <div className="text-[11px] bg-[#FFF9F2] text-[#6B5E75] px-3 py-1.5 rounded-xl border border-[#FFE8D6]">
            💡 <strong>Tip fonético:</strong> {PHONEME_DATA[item.sound].tip}
          </div>
        )}

        <div className="grid gap-3">
          {item.options.map((opt) => (
            <button
              key={opt}
              onClick={() => {
                const ok = opt === item.answer;
                recordAttempt(item.skillId, ok, item.type, isAssisted);
                if (ok) {
                  audio.playTone('correct');
                  setLuliMood('celebrate');
                  setFeedback({ type: 'ok', text: '¡Muy bien, Fátima! ✨' });
                  setTimeout(() => {
                    setFeedback(null);
                    setIsAssisted(false);
                    setSpeechResult(null);
                    if (isDiagnostic && exerciseIdx === DIAGNOSTIC_ITEMS.length - 1) {
                      setState((prev) => ({
                        ...prev,
                        diagnostic: { ...prev.diagnostic, completed: true, partCompleted: 3 },
                      }));
                      setView('home');
                    } else {
                      setExerciseIdx((p) => p + 1);
                    }
                  }, 850);
                } else {
                  audio.playTone('retry');
                  setLuliMood('encourage');
                  setFeedback({ type: 'retry', text: '¡Buen intento! Probemos otra vez.' });
                }
              }}
              className="w-full min-h-[64px] px-4 py-3 rounded-2xl bg-[#FFF9F2] hover:bg-[#E0F2FE] border-2 border-[#E2E8F0] font-bold text-xl active:scale-95 transition"
            >
              {opt}
            </button>
          ))}
        </div>

        {/* Lectura en voz alta opcional */}
        {item.readAloudTarget && (
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <button
              onClick={() => startSpeechCheck(item.readAloudTarget)}
              className={`w-full py-2.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 ${
                listening ? 'bg-rose-100 text-rose-600' : 'bg-[#EDE9FE] text-[#6D28D9]'
              }`}
            >
              {listening ? <MicOff size={18} /> : <Mic size={18} />}
              {listening ? 'Escuchando...' : 'Leer en voz alta (opcional)'}
            </button>
            {speechResult && (
              <div className={`text-xs font-semibold p-2 rounded-xl text-center ${
                speechResult.ok === true ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
              }`}>
                {speechResult.text}
              </div>
            )}
          </div>
        )}

        {/* Toggle suave: Independiente vs Con ayuda */}
        <div className="flex items-center justify-between pt-2 text-xs">
          <button
            onClick={() => setIsAssisted((a) => !a)}
            className={`px-3 py-1.5 rounded-full font-bold transition ${
              isAssisted ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {isAssisted ? '🤝 Con ayuda / pista' : '⭐ Respuesta independiente'}
          </button>
        </div>
      </div>
    );
  };

  // ============================================================================
  // 10. VISTAS PRINCIPALES
  // ============================================================================

  const renderHome = () => (
    <div className="space-y-5 pb-10">
      {/* Saludo de Luli */}
      <div className="bg-white rounded-[32px] p-5 shadow-md border-4 border-[#FFE8D6] flex flex-col items-center text-center relative">
        <LuliCharacter
          mood={luliMood}
          accessories={state.child.equippedAccessories}
          size={135}
          onClick={() => {
            setLuliMood('happy');
            audio.speak(`¡Hola ${state.child.name}! ¿Qué mundo quieres explorar hoy?`);
          }}
        />
        <h2 className="text-2xl font-bold text-[#9C6639] mt-1" style={{ fontFamily: 'Fredoka, sans-serif' }}>
          ¡Hola, {state.child.name}!
        </h2>
        <p className="text-sm text-[#6B5E75]">{luliMessage}</p>
        <div className="flex items-center gap-3 mt-3">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FEF9C3] text-[#92400E] font-bold text-sm">
            <Star size={16} className="fill-amber-400 text-amber-500" /> {state.child.stars} estrellas
          </span>
          <button
            onClick={() => audio.speak(`¡Hola ${state.child.name}! Hoy tienes ${state.child.stars} estrellas.`)}
            className="p-2 rounded-full bg-[#E0F2FE] text-[#0369A1]"
            title="Escuchar"
          >
            <Volume2 size={18} />
          </button>
        </div>
      </div>

      {/* Aviso suave si está fuera de horario */}
      {!todayCheck.allowed && (
        <div className="bg-[#FFE8D6] border-2 border-[#FDBA74] rounded-2xl p-4 text-center text-sm font-semibold text-[#9C6639]">
          🌙 Ahora es hora de descansar o jugar sin pantalla. Horario configurado: {state.settings.allowedStart} - {state.settings.allowedEnd}.
        </div>
      )}

      {/* Aventura Diagnóstica inicial */}
      {!state.diagnostic.completed && (
        <button
          onClick={() => startSession('diagnostic')}
          className="w-full min-h-[76px] rounded-[28px] bg-gradient-to-r from-[#4ADE80] to-[#34D399] text-white p-4 shadow-lg flex items-center justify-between active:scale-95 transition"
        >
          <div className="text-left">
            <div className="text-xs font-bold uppercase opacity-90">¡Comienza aquí!</div>
            <div className="text-lg font-bold" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              Aventura Diagnóstica con Luli
            </div>
            <div className="text-xs opacity-95">Ayuda a Luli a preparar su mochila</div>
          </div>
          <span className="text-3xl">🎒</span>
        </button>
      )}

      {/* 6 Mundos Ilustrados */}
      <div>
        <h3 className="text-lg font-bold text-[#3B3142] mb-3 px-1" style={{ fontFamily: 'Fredoka, sans-serif' }}>
          Mundos de Luli
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {WORLDS.map((w) => {
            const unlocked = isWorldUnlocked(w.id);
            return (
              <button
                key={w.id}
                disabled={!unlocked}
                onClick={() => startSession('world', w.id)}
                className={`rounded-[26px] p-4 text-left border-4 transition shadow-sm min-h-[130px] flex flex-col justify-between ${
                  unlocked ? 'active:scale-95 cursor-pointer' : 'opacity-60 grayscale cursor-not-allowed'
                }`}
                style={{ backgroundColor: w.bg, borderColor: w.border }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{w.emoji}</span>
                  {!unlocked && <Lock size={16} className="text-slate-600" />}
                </div>
                <div>
                  <div className="text-[11px] font-bold opacity-75">{w.stage}</div>
                  <div className="text-sm font-bold leading-tight" style={{ fontFamily: 'Fredoka, sans-serif' }}>
                    {w.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accesos rápidos infantiles */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setView('room')}
          className="min-h-[68px] rounded-[24px] bg-[#EDE9FE] border-2 border-[#C4B5FD] p-3 flex items-center gap-2 font-bold text-[#5B21B6] active:scale-95 transition"
        >
          <span className="text-2xl">🎁</span> Cuarto de Luli
        </button>
        <button
          onClick={() => setView('missions')}
          className="min-h-[68px] rounded-[24px] bg-[#DFF7EC] border-2 border-[#86EFAC] p-3 flex items-center gap-2 font-bold text-[#166534] active:scale-95 transition"
        >
          <span className="text-2xl">🌿</span> En Familia
        </button>
      </div>
    </div>
  );

  const renderRoom = () => (
    <div className="space-y-4 pb-10">
      <div className="bg-white rounded-[32px] p-5 shadow-md border-4 border-[#C4B5FD] text-center">
        <h2 className="text-xl font-bold text-[#5B21B6]" style={{ fontFamily: 'Fredoka, sans-serif' }}>
          Cuarto de Luli
        </h2>
        <div className="my-2">
          <LuliCharacter mood="happy" accessories={state.child.equippedAccessories} size={140} />
        </div>
        <div className="flex flex-wrap justify-center gap-2 mt-2">
          {state.child.unlockedDecor.map((id) => {
            const dec = ROOM_DECOR.find((d) => d.id === id);
            return dec ? <span key={id} className="text-2xl" title={dec.name}>{dec.emoji}</span> : null;
          })}
        </div>
        <p className="text-xs text-[#6B5E75] mt-2">Tienes {state.child.stars} estrellas ganadas con tu esfuerzo.</p>
      </div>

      <div className="bg-white rounded-[28px] p-4 shadow-sm border border-[#EDE9FE] space-y-3">
        <h3 className="font-bold text-base">Accesorios de Luli</h3>
        <div className="grid grid-cols-2 gap-2">
          {ACCESSORIES.map((acc) => {
            const unlocked = state.child.unlockedAccessories.includes(acc.id);
            const equipped = state.child.equippedAccessories.includes(acc.id);
            return (
              <button
                key={acc.id}
                disabled={!unlocked}
                onClick={() => {
                  setState((prev) => ({
                    ...prev,
                    child: {
                      ...prev.child,
                      equippedAccessories: equipped
                        ? prev.child.equippedAccessories.filter((x) => x !== acc.id)
                        : [...prev.child.equippedAccessories, acc.id],
                    },
                  }));
                  audio.playTone('tap');
                }}
                className={`p-3 rounded-2xl border-2 text-left transition ${
                  equipped
                    ? 'bg-emerald-50 border-emerald-400'
                    : unlocked
                    ? 'bg-[#FFF9F2] border-[#FFE8D6]'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-2xl">{acc.emoji}</span>
                  {!unlocked && <span className="text-xs font-bold">⭐ {acc.cost}</span>}
                </div>
                <div className="text-xs font-bold mt-1">{acc.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-[28px] p-4 shadow-sm border border-[#FCE7F3]">
        <h3 className="font-bold text-base mb-2">Cuentos coleccionados ({state.child.completedStories.length}/3)</h3>
        <div className="flex gap-2">
          {STORIES.map((s) => {
            const done = state.child.completedStories.includes(s.id);
            return (
              <div key={s.id} className={`flex-1 p-3 rounded-2xl text-center border-2 ${done ? 'bg-[#FCE7F3] border-[#F472B6]' : 'bg-slate-50 border-slate-200 opacity-50'}`}>
                <div className="text-2xl">{s.emoji}</div>
                <div className="text-[11px] font-bold mt-1">{s.title}</div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={() => {
          setPrintDoc({ type: 'diploma', letter: 'M' });
          setView('print_view');
        }}
        className="w-full py-3.5 rounded-2xl bg-[#FEF9C3] border-2 border-[#FDE047] font-bold text-[#92400E] flex items-center justify-center gap-2"
      >
        <Award size={20} /> Ver / Imprimir Diploma de {state.child.name}
      </button>
    </div>
  );

  const renderMissions = () => (
    <div className="space-y-4 pb-10">
      <div className="bg-[#DFF7EC] rounded-[28px] p-4 border-2 border-[#86EFAC]">
        <h2 className="text-xl font-bold text-[#166534]" style={{ fontFamily: 'Fredoka, sans-serif' }}>
          Misiones en Familia (Sin Pantalla)
        </h2>
        <p className="text-xs text-[#166534] mt-1">No hace falta completarlas todas. ¡Elige la que más disfruten hoy!</p>
      </div>
      <div className="space-y-3">
        {state.missions.map((m) => (
          <div key={m.id} className="bg-white rounded-2xl p-4 shadow-sm border border-[#DFF7EC] flex items-start gap-3">
            <button
              onClick={() => {
                setState((prev) => ({
                  ...prev,
                  missions: prev.missions.map((x) =>
                    x.id === m.id ? { ...x, completed: !x.completed, dateCompleted: !x.completed ? new Date().toISOString() : null } : x
                  ),
                }));
                audio.playTone('tap');
              }}
              className={`min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center border-2 ${
                m.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300'
              }`}
            >
              {m.completed && <Check size={18} />}
            </button>
            <div className="flex-1">
              <div className={`font-bold text-sm ${m.completed ? 'line-through text-slate-400' : ''}`}>{m.title}</div>
              <p className="text-xs text-[#6B5E75] mt-0.5">{m.text}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => {
            setPrintDoc({ type: 'trazo', letter: 'M' });
            setView('print_view');
          }}
          className="py-3 rounded-2xl bg-[#FFE8D6] font-bold text-sm text-[#9C6639] flex items-center justify-center gap-1"
        >
          <Printer size={16} /> Ficha Trazo
        </button>
        <button
          onClick={() => {
            setPrintDoc({ type: 'silabas', letter: 'M' });
            setView('print_view');
          }}
          className="py-3 rounded-2xl bg-[#E0F2FE] font-bold text-sm text-[#0369A1] flex items-center justify-center gap-1"
        >
          <Printer size={16} /> Tarjetas Sílabas
        </button>
      </div>
    </div>
  );

  // Panel Parental Completo
  const renderParentPanel = () => (
    <div className="space-y-4 pb-16">
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 flex items-center justify-between">
        <div>
          <div className="text-xs font-bold text-emerald-600 uppercase">Panel Parental</div>
          <div className="font-bold text-base">
            {activeParent?.role} – {activeParent?.name}
          </div>
        </div>
        <button
          onClick={() => {
            setActiveParent(null);
            setView('home');
          }}
          className="px-3 py-2 rounded-xl bg-slate-100 font-bold text-xs"
        >
          Salir
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'resumen', label: 'Resumen' },
          { id: 'habilidades', label: 'Habilidades' },
          { id: 'sesiones', label: 'Sesiones' },
          { id: 'config', label: 'Config.' },
          { id: 'nube', label: 'Nube' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setParentTab(t.id)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
              parentTab === t.id ? 'bg-[#3B3142] text-white' : 'bg-white border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {parentTab === 'resumen' && (
        <div className="space-y-4">
          {state.sessions.length === 0 ? (
            <div className="bg-[#FFF9F2] border-2 border-dashed border-[#C68B59] rounded-2xl p-5 text-center text-sm text-[#6B5E75]">
              Aún no hay sesiones completadas. Cuando {state.child.name} termine su primera sesión o evaluación diagnóstica, verás aquí su evolución real.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white p-3 rounded-2xl text-center shadow-sm">
                <div className="text-xl font-bold text-emerald-600">{state.sessions.length}</div>
                <div className="text-[11px] text-slate-500">Sesiones</div>
              </div>
              <div className="bg-white p-3 rounded-2xl text-center shadow-sm">
                <div className="text-xl font-bold text-amber-500">{state.child.stars}</div>
                <div className="text-[11px] text-slate-500">Estrellas</div>
              </div>
              <div className="bg-white p-3 rounded-2xl text-center shadow-sm">
                <div className="text-xl font-bold text-sky-600">
                  {state.sessions.reduce((a, s) => a + Math.round(s.durationSeconds / 60), 0)}m
                </div>
                <div className="text-[11px] text-slate-500">Total uso</div>
              </div>
            </div>
          )}

          {/* 5 Pilares */}
          <div className="bg-white rounded-3xl p-4 shadow-sm space-y-3">
            <h3 className="font-bold text-sm">5 Pilares de la Lectura</h3>
            {pillarStats.map((p) => (
              <div key={p.pillar}>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{p.pillar}</span>
                  <span>{p.pct}% ({p.dominated}/{p.total} dom.)</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#4ADE80] rounded-full transition-all" style={{ width: `${p.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Gráfico SVG semanal */}
          <div className="bg-white rounded-3xl p-4 shadow-sm">
            <h3 className="font-bold text-sm mb-3">Minutos últimos 7 días</h3>
            <div className="flex items-end justify-between h-28 gap-2 px-1">
              {weeklyMinutes.map((d, i) => {
                const max = Math.max(15, ...weeklyMinutes.map((x) => x.mins));
                const h = Math.round((d.mins / max) * 100);
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-500">{d.mins}</span>
                    <div className="w-full bg-[#E0F2FE] rounded-t-lg relative overflow-hidden" style={{ height: '72px' }}>
                      <div className="w-full bg-sky-400 rounded-t-lg absolute bottom-0" style={{ height: `${h}%` }} />
                    </div>
                    <span className="text-[10px] font-semibold uppercase">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Plan 6 semanas */}
          <div className="bg-white rounded-3xl p-4 shadow-sm space-y-2">
            <h3 className="font-bold text-sm">Plan Orientativo de 6 Semanas</h3>
            {[
              'Semana 1: Diagnóstico y refuerzo de sonidos',
              'Semana 2: Letras y fonemas por consolidar',
              'Semana 3: Combinación C + V (sílabas)',
              'Semana 4: Formación y lectura de palabras',
              'Semana 5: Palabras nuevas y oraciones',
              'Semana 6: Comprensión y cuentos cortos',
            ].map((w, i) => (
              <div key={i} className="text-xs bg-[#FFF9F2] px-3 py-2 rounded-xl border border-[#FFE8D6]">{w}</div>
            ))}
          </div>
        </div>
      )}

      {parentTab === 'habilidades' && (
        <div className="space-y-3">
          <div className="flex gap-1.5 flex-wrap">
            {['todas', 'en_aprendizaje', 'en_consolidacion', 'dominada'].map((f) => (
              <button
                key={f}
                onClick={() => setSkillFilter(f)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${skillFilter === f ? 'bg-[#C68B59] text-white' : 'bg-white border'}`}
              >
                {f.replace('_', ' ')}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {INITIAL_SKILLS.filter((s) => skillFilter === 'todas' || state.skills[s.id]?.status === skillFilter).map((s) => {
              const st = state.skills[s.id];
              return (
                <div key={s.id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm">{s.label}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      st.status === 'dominada'
                        ? 'bg-emerald-100 text-emerald-700'
                        : st.status === 'en_consolidacion'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {st.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex gap-3">
                    <span>Indep.: {st.independentCorrect}</span>
                    <span>Ayuda: {st.assistedCorrect}</span>
                    <span>Errores: {st.errorCount}</span>
                    {st.recurringDifficulty && <span className="text-rose-600 font-bold">Reforzar</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {parentTab === 'sesiones' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => { setPrintDoc({ type: 'informe' }); setView('print_view'); }} className="py-3 rounded-2xl bg-[#E0F2FE] font-bold text-xs text-[#0369A1] flex items-center justify-center gap-1">
              <Printer size={15} /> Imprimir Informe
            </button>
            <button onClick={() => { setPrintDoc({ type: 'diploma' }); setView('print_view'); }} className="py-3 rounded-2xl bg-[#FEF9C3] font-bold text-xs text-[#92400E] flex items-center justify-center gap-1">
              <Award size={15} /> Imprimir Diploma
            </button>
          </div>
          {state.sessions.length === 0 ? (
            <p className="text-xs text-center text-slate-500 py-4">Sin sesiones registradas todavía.</p>
          ) : (
            state.sessions.map((s) => (
              <div key={s.id} className="bg-white p-3 rounded-2xl shadow-sm text-xs flex justify-between">
                <div>
                  <div className="font-bold">{new Date(s.date).toLocaleDateString('es-PE')}</div>
                  <div className="text-slate-500">{s.itemsCompleted} actividades · {s.independent} indep. / {s.assisted} ayuda</div>
                </div>
                <div className="font-bold text-sky-600">{Math.round(s.durationSeconds / 60)} min</div>
              </div>
            ))
          )}
        </div>
      )}

      {parentTab === 'config' && (
        <div className="bg-white rounded-3xl p-4 shadow-sm space-y-4 text-sm">
          <div>
            <label className="font-bold block mb-1">Duración máxima de sesión: {state.settings.maxSessionMinutes} min</label>
            <input
              type="range"
              min={5}
              max={20}
              value={state.settings.maxSessionMinutes}
              onChange={(e) => {
                const v = Number(e.target.value);
                setState((prev) => ({ ...prev, settings: { ...prev.settings, maxSessionMinutes: v } }));
                logAudit(`Cambió límite diario a ${v} min`);
              }}
              className="w-full accent-[#C68B59]"
            />
          </div>
          <div>
            <label className="font-bold block mb-2">Días permitidos</label>
            <div className="flex gap-1.5 flex-wrap">
              {DAYS_OF_WEEK.map((d) => {
                const active = state.settings.allowedDays.includes(d.id);
                return (
                  <button
                    key={d.id}
                    onClick={() => {
                      const next = active
                        ? state.settings.allowedDays.filter((x) => x !== d.id)
                        : [...state.settings.allowedDays, d.id];
                      setState((prev) => ({ ...prev, settings: { ...prev.settings, allowedDays: next } }));
                      logAudit(`Actualizó días permitidos`);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs ${active ? 'bg-emerald-500 text-white' : 'bg-slate-100'}`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold text-xs block mb-1">Hora inicio</label>
              <input
                type="time"
                value={state.settings.allowedStart}
                onChange={(e) => setState((prev) => ({ ...prev, settings: { ...prev.settings, allowedStart: e.target.value } }))}
                className="w-full border rounded-xl px-2 py-1.5"
              />
            </div>
            <div>
              <label className="font-bold text-xs block mb-1">Hora fin</label>
              <input
                type="time"
                value={state.settings.allowedEnd}
                onChange={(e) => setState((prev) => ({ ...prev, settings: { ...prev.settings, allowedEnd: e.target.value } }))}
                className="w-full border rounded-xl px-2 py-1.5"
              />
            </div>
          </div>
          <div>
            <label className="font-bold block mb-1">Desbloquear mundos manualmente</label>
            <div className="flex flex-wrap gap-1.5">
              {WORLDS.map((w) => {
                const on = state.settings.manualUnlockedWorlds.includes(w.id);
                return (
                  <button
                    key={w.id}
                    onClick={() => {
                      const next = on
                        ? state.settings.manualUnlockedWorlds.filter((x) => x !== w.id)
                        : [...state.settings.manualUnlockedWorlds, w.id];
                      setState((prev) => ({ ...prev, settings: { ...prev.settings, manualUnlockedWorlds: next } }));
                      logAudit(`${on ? 'Bloqueó' : 'Desbloqueó'} mundo ${w.title}`);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold ${on ? 'bg-amber-200 text-amber-900' : 'bg-slate-100'}`}
                  >
                    {w.emoji} {w.stage}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {parentTab === 'nube' && (
        <div className="bg-white rounded-3xl p-4 shadow-sm space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-bold flex items-center gap-1.5"><Cloud size={18} className="text-sky-500" /> Sincronización Supabase</span>
            <span className="text-[11px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
              Cola: {state.syncQueue.length}
            </span>
          </div>
          <input
            placeholder="SUPABASE_URL (https://xxx.supabase.co)"
            value={state.supabase.url}
            onChange={(e) => setState((prev) => ({ ...prev, supabase: { ...prev.supabase, url: e.target.value } }))}
            className="w-full border rounded-xl px-3 py-2 text-xs"
          />
          <input
            placeholder="SUPABASE_ANON_KEY"
            value={state.supabase.anonKey}
            onChange={(e) => setState((prev) => ({ ...prev, supabase: { ...prev.supabase, anonKey: e.target.value } }))}
            className="w-full border rounded-xl px-3 py-2 text-xs"
          />
          <button onClick={syncWithSupabase} className="w-full py-2.5 rounded-xl bg-sky-500 text-white font-bold text-xs">
            Sincronizar ahora
          </button>
          {syncStatus && <p className="text-xs text-slate-600 font-semibold">{syncStatus}</p>}

          <div className="pt-3 border-t space-y-2">
            <button
              onClick={() => {
                const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `luli-progreso-${state.child.name.toLowerCase()}.json`;
                a.click();
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center gap-1"
            >
              <Download size={15} /> Exportar datos (JSON)
            </button>
            <button
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY);
                setState(DEFAULT_STATE);
                setView('home');
              }}
              className="w-full py-2.5 rounded-xl bg-rose-50 text-rose-700 font-bold text-xs flex items-center justify-center gap-1"
            >
              <Trash2 size={15} /> Eliminar todos los datos
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Vista imprimible (@media print)
  const renderPrintView = () => (
    <div className="bg-white rounded-3xl p-6 shadow-md space-y-4">
      <div className="flex justify-between items-center print:hidden">
        <button onClick={() => setView(activeParent ? 'parent_panel' : 'home')} className="px-3 py-2 rounded-xl bg-slate-100 font-bold text-xs">
          ← Volver
        </button>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-[#C68B59] text-white font-bold text-xs flex items-center gap-1">
          <Printer size={16} /> Imprimir
        </button>
      </div>

      {printDoc.type === 'trazo' && (
        <div className="text-center border-4 border-dashed border-[#C68B59] rounded-3xl p-8 space-y-6">
          <h2 className="text-2xl font-bold" style={{ fontFamily: 'Fredoka, sans-serif' }}>Ficha de Trazo Montessori – {state.child.name}</h2>
          <div className="text-[140px] font-bold leading-none text-slate-300" style={{ WebkitTextStroke: '3px #9C6639', fontFamily: 'Fredoka, sans-serif' }}>
            {printDoc.letter || 'M'}
          </div>
          <p className="text-base font-semibold">Repasa la letra con tu lápiz o dedo siguiendo las líneas.</p>
          <div className="h-28 border-2 border-dashed border-slate-300 rounded-2xl flex items-center justify-center text-slate-400 text-sm">
            Dibuja aquí algo que empiece con {printDoc.letter || 'M'}
          </div>
        </div>
      )}

      {printDoc.type === 'silabas' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-center">Tarjetas Recortables de Sílabas</h2>
          <div className="grid grid-cols-3 gap-3">
            {['MA', 'ME', 'MI', 'MO', 'MU', 'PA', 'PE', 'PI', 'PO', 'PU', 'SA', 'LA'].map((sil) => (
              <div key={sil} className="border-2 border-dashed border-slate-500 rounded-xl p-6 text-center text-3xl font-bold">
                {sil}
              </div>
            ))}
          </div>
        </div>
      )}

      {printDoc.type === 'diploma' && (
        <div className="border-8 border-double border-amber-400 rounded-3xl p-8 text-center space-y-4 bg-[#FFF9F2]">
          <div className="text-4xl">🏆</div>
          <h2 className="text-3xl font-bold text-[#9C6639]" style={{ fontFamily: 'Fredoka, sans-serif' }}>Diploma de Exploradora Lectora</h2>
          <p className="text-base">Otorgado con mucho cariño a:</p>
          <div className="text-4xl font-bold text-emerald-600" style={{ fontFamily: 'Fredoka, sans-serif' }}>{state.child.name}</div>
          <p className="text-sm">Por su esfuerzo, curiosidad y alegría aprendiendo a leer junto a Luli.</p>
          <div className="pt-4 text-xs font-bold text-[#6B5E75]">
            Firmado: Luli 🐾 · Estrellas ganadas: {state.child.stars}
          </div>
        </div>
      )}

      {printDoc.type === 'informe' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Informe Familiar – {state.child.name}</h2>
          <p className="text-sm">Sesiones completadas: {state.sessions.length} | Estrellas: {state.child.stars}</p>
          <div className="space-y-2">
            {pillarStats.map((p) => (
              <div key={p.pillar} className="flex justify-between border-b py-1 text-sm">
                <span>{p.pillar}</span>
                <strong>{p.pct}% ({p.dominated}/{p.total})</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // ============================================================================
  // 11. LAYOUT PRINCIPAL MOBILE-FIRST ANDROID
  // ============================================================================

  const activeWorld = activeWorldId ? WORLDS.find((w) => w.id === activeWorldId) : null;
  const currentList = view === 'diagnostic' ? DIAGNOSTIC_ITEMS : activeWorldId ? WORLD_EXERCISES[activeWorldId] || [] : [];
  const currentItem = currentList[exerciseIdx];

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-[#3B3142] flex flex-col items-center" style={{ fontFamily: 'Nunito, sans-serif' }}>
      <style>{`
        @keyframes luliFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes luliWave { 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(-16deg)} }
        @keyframes luliTilt { 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(5deg)} }
        .luli-float { animation: luliFloat 3s ease-in-out infinite; }
        .luli-wave { animation: luliWave 1.4s ease-in-out infinite; }
        .luli-tilt { animation: luliTilt 1.5s ease-in-out infinite; }
        @media print {
          body { background: white !important; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>

      {/* Cabecera compacta móvil */}
      <header className="w-full max-w-md px-4 pt-4 pb-2 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-2">
          {view !== 'home' && !sessionActive && (
            <button onClick={() => setView('home')} className="p-2 rounded-full bg-white shadow-sm border border-[#FFE8D6]">
              <ChevronLeft size={20} />
            </button>
          )}
          {sessionActive && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E0F2FE] text-[#0369A1] font-bold text-xs shadow-sm">
              <Clock size={14} /> {formatTimer(secondsLeft)}
            </div>
          )}
          {!sessionActive && (
            <span className="font-bold text-lg text-[#9C6639]" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              Luli
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => audio.setMuted((m) => !m)}
            className="p-2 rounded-full bg-white shadow-sm border border-[#FFE8D6] text-[#9C6639]"
            title={audio.muted ? 'Activar sonido' : 'Silenciar'}
          >
            {audio.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <button
            onClick={() => {
              setPinInput('');
              setPinError('');
              setView('parent_login');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/90 border border-slate-200 text-xs font-bold text-slate-600 shadow-sm"
          >
            <Lock size={13} /> Papá / Mamá
          </button>
        </div>
      </header>

      {/* Contenedor principal */}
      <main className="w-full max-w-md px-4 pt-2 flex-1">
        {view === 'home' && renderHome()}
        {view === 'room' && renderRoom()}
        {view === 'missions' && renderMissions()}
        {view === 'parent_panel' && renderParentPanel()}
        {view === 'print_view' && renderPrintView()}

        {/* Login Parental */}
        {view === 'parent_login' && (
          <div className="bg-white rounded-[32px] p-6 shadow-md border-4 border-[#E0F2FE] space-y-4">
            <h2 className="text-xl font-bold text-center" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              Acceso Parental
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {state.parents.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedParentId(p.id)}
                  className={`p-3 rounded-2xl border-2 font-bold text-sm ${
                    selectedParentId === p.id ? 'bg-[#E0F2FE] border-[#38BDF8]' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  {p.role} – {p.name}
                </button>
              ))}
            </div>
            <input
              type="password"
              maxLength={4}
              placeholder="PIN de 4 dígitos"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              className="w-full text-center tracking-[0.5em] text-2xl font-bold rounded-2xl border-2 border-slate-200 py-3"
            />
            {pinError && <p className="text-xs text-rose-600 text-center font-bold">{pinError}</p>}
            <button
              onClick={() => {
                const p = state.parents.find((x) => x.id === selectedParentId);
                if (p && pinInput === p.pin) {
                  setActiveParent(p);
                  setView('parent_panel');
                } else {
                  setPinError('PIN incorrecto. Intenta nuevamente.');
                }
              }}
              className="w-full py-3.5 rounded-2xl bg-[#3B3142] text-white font-bold"
            >
              Entrar al panel
            </button>
          </div>
        )}

        {/* Despedida amable (fin de sesión) */}
        {view === 'goodbye' && (
          <div className="bg-white rounded-[32px] p-6 shadow-md border-4 border-[#86EFAC] text-center space-y-4">
            <LuliCharacter mood="goodbye" accessories={state.child.equippedAccessories} size={140} />
            <h2 className="text-2xl font-bold text-emerald-700" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              ¡Misión cumplida, {state.child.name}!
            </h2>
            <p className="text-sm text-[#6B5E75]">{luliMessage}</p>
            <div className="bg-[#DFF7EC] p-4 rounded-2xl text-left">
              <div className="text-xs font-bold uppercase text-emerald-800 mb-1">Misión fuera de la pantalla:</div>
              <div className="text-sm font-bold text-emerald-900">
                {state.missions.find((m) => !m.completed)?.text || 'Lee un cuento en papel junto a mamá o papá.'}
              </div>
            </div>
            <button
              onClick={() => setView('home')}
              className="w-full py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm"
            >
              Volver al inicio
            </button>
          </div>
        )}

        {/* Pausa de descanso */}
        {view === 'break' && (
          <div className="bg-white rounded-[32px] p-6 shadow-md border-4 border-[#BAE6FD] text-center space-y-4">
            <LuliCharacter mood="encourage" accessories={state.child.equippedAccessories} size={130} />
            <h2 className="text-xl font-bold text-sky-700">Respira hondo con Luli 🌬️</h2>
            <p className="text-sm text-[#6B5E75]">Estira tus bracitos y parpadea despacito. ¡Lo estás haciendo genial!</p>
            <button
              onClick={() => setView(activeWorldId ? 'world' : 'diagnostic')}
              className="w-full py-3.5 rounded-2xl bg-sky-500 text-white font-bold"
            >
              Seguir jugando
            </button>
          </div>
        )}

        {/* Vista de Diagnóstico o Mundo activo */}
        {(view === 'diagnostic' || view === 'world') && (
          <div className="space-y-4 pb-8">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#9C6639]">
                {view === 'diagnostic' ? 'Aventura Diagnóstica' : activeWorld?.title}
              </span>
              <span className="text-xs font-bold bg-white px-2.5 py-1 rounded-full border">
                {Math.min(exerciseIdx + 1, currentList.length)} / {currentList.length}
              </span>
            </div>

            <div className="flex flex-col items-center">
              <LuliCharacter mood={luliMood} accessories={state.child.equippedAccessories} size={96} />
              {feedback && (
                <div className={`mt-1 px-4 py-1.5 rounded-full text-sm font-bold ${
                  feedback.type === 'ok' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {feedback.text}
                </div>
              )}
            </div>

            {currentItem ? (
              renderExerciseCard(currentItem, view === 'diagnostic')
            ) : (
              <div className="bg-white rounded-[32px] p-6 text-center shadow-md border-4 border-[#86EFAC] space-y-3">
                <div className="text-4xl">🎉</div>
                <h3 className="text-xl font-bold text-emerald-700" style={{ fontFamily: 'Fredoka, sans-serif' }}>
                  ¡Completaste este recorrido!
                </h3>
                <button
                  onClick={() => finishSession(false)}
                  className="w-full py-3.5 rounded-2xl bg-emerald-500 text-white font-bold shadow"
                >
                  Guardar y terminar sesión
                </button>
              </div>
            )}

            {/* Controles suaves de sesión */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setView('break')}
                className="flex-1 py-2.5 rounded-2xl bg-[#E0F2FE] text-[#0369A1] font-bold text-xs flex items-center justify-center gap-1"
              >
                <Pause size={14} /> Descanso
              </button>
              <button
                onClick={() => finishSession(false)}
                className="flex-1 py-2.5 rounded-2xl bg-[#FFE8D6] text-[#9C6639] font-bold text-xs"
              >
                Terminar por hoy
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
