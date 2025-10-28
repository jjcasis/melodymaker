export type PlanTier = 'free' | 'pro' | 'business';

export type EventType = 'birthday' | 'anniversary' | 'custom';

export type ReminderChannel = 'email' | 'sms';

export interface UserProfile {
  id: string;
  plan_tier: PlanTier;
  created_at: string;
  updated_at: string;
}

export interface OtherDate {
  label: string;
  date: string;
}

export interface Receiver {
  id: string;
  user_id: string;
  name: string;
  relationship?: string;
  birthdate?: string;
  other_dates: OtherDate[];
  preferences: string[];
  budget_min?: number;
  budget_max?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ReceiverInput {
  name: string;
  relationship?: string;
  birthdate?: string;
  other_dates?: OtherDate[];
  preferences?: string[];
  budget_min?: number;
  budget_max?: number;
  notes?: string;
}

export interface SavedItem {
  id: string;
  receiver_id: string;
  user_id: string;
  title: string;
  description?: string;
  thumbnail_url?: string;
  affiliate_link?: string;
  price_estimated?: number;
  created_at: string;
}

export interface SavedItemInput {
  title: string;
  description?: string;
  thumbnail_url?: string;
  affiliate_link?: string;
  price_estimated?: number;
}

export interface Event {
  id: string;
  receiver_id: string;
  user_id: string;
  event_type: EventType;
  event_date: string;
  reminder_offset_days: number;
  channel: ReminderChannel;
  sent_at?: string;
  created_at: string;
}

export interface EventInput {
  receiver_id: string;
  event_type: EventType;
  event_date: string;
  reminder_offset_days?: number;
  channel?: ReminderChannel;
}

export interface Suggestion {
  id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  price?: number;
  affiliate_link?: string;
  tags: string[];
  source: string;
}

export interface ReceiverDetail extends Receiver {
  wishlist: SavedItem[];
  upcoming_events: Event[];
}

export interface DashboardData {
  upcomingEvents: Array<Event & { receiver: Receiver }>;
  recentItems: Array<SavedItem & { receiver: Receiver }>;
  receiverCount: number;
}
