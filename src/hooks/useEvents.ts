import { useState, useEffect } from 'react';
import { getEvents, createEvent, updateEvent, deleteEvent } from '../lib/api';
import type { Event, EventInput } from '../types';

export function useEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const addEvent = async (input: EventInput) => {
    const newEvent = await createEvent(input);
    setEvents((prev) => [...prev, newEvent].sort((a, b) =>
      a.event_date.localeCompare(b.event_date)
    ));
    return newEvent;
  };

  const editEvent = async (id: string, input: Partial<EventInput>) => {
    const updated = await updateEvent(id, input);
    setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
    return updated;
  };

  const removeEvent = async (id: string) => {
    await deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return {
    events,
    loading,
    error,
    refetch: fetchEvents,
    addEvent,
    editEvent,
    removeEvent,
  };
}
