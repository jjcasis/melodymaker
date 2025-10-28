export const APP_NAME = import.meta.env.VITE_APP_NAME || 'GIFTMAGIC';

export const PLAN_LIMITS = {
  free: {
    receivers: 3,
    reminders: 10,
    llm_suggestions: 0,
  },
  pro: {
    receivers: Infinity,
    reminders: Infinity,
    llm_suggestions: 50,
  },
  business: {
    receivers: Infinity,
    reminders: Infinity,
    llm_suggestions: 200,
  },
} as const;

export const RELATIONSHIPS = [
  'Pareja',
  'Madre',
  'Padre',
  'Hermano/a',
  'Hijo/a',
  'Amigo/a',
  'Compañero/a de trabajo',
  'Familiar',
  'Otro',
] as const;

export const GIFT_TAGS = [
  'libros',
  'tecnología',
  'deportes',
  'hogar',
  'jardinería',
  'vino',
  'gourmet',
  'bienestar',
  'spa',
  'moda',
  'joyería',
  'arte',
  'música',
  'viajes',
  'experiencias',
] as const;

export const EVENT_TYPES = [
  { value: 'birthday', label: 'Cumpleaños' },
  { value: 'anniversary', label: 'Aniversario' },
  { value: 'custom', label: 'Evento personalizado' },
] as const;

export const REMINDER_OFFSETS = [
  { value: 1, label: '1 día antes' },
  { value: 3, label: '3 días antes' },
  { value: 7, label: '1 semana antes' },
  { value: 14, label: '2 semanas antes' },
  { value: 30, label: '1 mes antes' },
] as const;
