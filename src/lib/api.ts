import { supabase } from './supabase';
import type {
  Receiver,
  ReceiverInput,
  ReceiverDetail,
  SavedItem,
  SavedItemInput,
  Event,
  EventInput,
  Suggestion,
  UserProfile,
  DashboardData,
} from '../types';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// Auth
export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new ApiError(400, error.message);
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new ApiError(401, error.message);
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new ApiError(500, error.message);
}

export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw new ApiError(401, error.message);
  return user;
}

// User Profile
export async function getUserProfile(): Promise<UserProfile> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .single();

  if (error) throw new ApiError(404, error.message);
  return data;
}

// Receivers
export async function getReceivers(): Promise<Receiver[]> {
  const { data, error } = await supabase
    .from('receivers')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new ApiError(500, error.message);
  return data || [];
}

export async function getReceiver(id: string): Promise<ReceiverDetail> {
  const { data: receiver, error: receiverError } = await supabase
    .from('receivers')
    .select('*')
    .eq('id', id)
    .single();

  if (receiverError) throw new ApiError(404, receiverError.message);

  const { data: wishlist, error: wishlistError } = await supabase
    .from('saved_items')
    .select('*')
    .eq('receiver_id', id)
    .order('created_at', { ascending: false });

  if (wishlistError) throw new ApiError(500, wishlistError.message);

  const { data: events, error: eventsError } = await supabase
    .from('events')
    .select('*')
    .eq('receiver_id', id)
    .order('event_date', { ascending: true });

  if (eventsError) throw new ApiError(500, eventsError.message);

  return {
    ...receiver,
    wishlist: wishlist || [],
    upcoming_events: events || [],
  };
}

export async function createReceiver(input: ReceiverInput): Promise<Receiver> {
  const { data, error } = await supabase
    .from('receivers')
    .insert(input)
    .select()
    .single();

  if (error) throw new ApiError(400, error.message);
  return data;
}

export async function updateReceiver(id: string, input: ReceiverInput): Promise<Receiver> {
  const { data, error } = await supabase
    .from('receivers')
    .update(input)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new ApiError(400, error.message);
  return data;
}

export async function deleteReceiver(id: string): Promise<void> {
  const { error } = await supabase
    .from('receivers')
    .delete()
    .eq('id', id);

  if (error) throw new ApiError(400, error.message);
}

// Saved Items
export async function addItemToWishlist(receiverId: string, input: SavedItemInput): Promise<SavedItem> {
  const { data, error } = await supabase
    .from('saved_items')
    .insert({ ...input, receiver_id: receiverId })
    .select()
    .single();

  if (error) throw new ApiError(400, error.message);
  return data;
}

export async function removeItemFromWishlist(itemId: string): Promise<void> {
  const { error } = await supabase
    .from('saved_items')
    .delete()
    .eq('id', itemId);

  if (error) throw new ApiError(400, error.message);
}

// Events
export async function getEvents(): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('event_date', { ascending: true });

  if (error) throw new ApiError(500, error.message);
  return data || [];
}

export async function createEvent(input: EventInput): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .insert(input)
    .select()
    .single();

  if (error) throw new ApiError(400, error.message);
  return data;
}

export async function updateEvent(id: string, input: Partial<EventInput>): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .update(input)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new ApiError(400, error.message);
  return data;
}

export async function deleteEvent(id: string): Promise<void> {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id);

  if (error) throw new ApiError(400, error.message);
}

// Suggestions
export async function getSuggestions(): Promise<Suggestion[]> {
  const response = await fetch('/mock-data/suggestions.json');
  if (!response.ok) throw new ApiError(500, 'Failed to load suggestions');
  return response.json();
}

// Dashboard
export async function getDashboardData(): Promise<DashboardData> {
  const { data: receivers, error: receiversError } = await supabase
    .from('receivers')
    .select('*');

  if (receiversError) throw new ApiError(500, receiversError.message);

  const { data: events, error: eventsError } = await supabase
    .from('events')
    .select('*, receivers(*)')
    .gte('event_date', new Date().toISOString().split('T')[0])
    .order('event_date', { ascending: true })
    .limit(5);

  if (eventsError) throw new ApiError(500, eventsError.message);

  const { data: items, error: itemsError } = await supabase
    .from('saved_items')
    .select('*, receivers(*)')
    .order('created_at', { ascending: false })
    .limit(5);

  if (itemsError) throw new ApiError(500, itemsError.message);

  return {
    upcomingEvents: events || [],
    recentItems: items || [],
    receiverCount: receivers?.length || 0,
  };
}
