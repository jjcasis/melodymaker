import { useState, useEffect } from 'react';
import {
  getReceivers,
  getReceiver,
  createReceiver,
  updateReceiver,
  deleteReceiver,
} from '../lib/api';
import type { Receiver, ReceiverInput, ReceiverDetail } from '../types';

export function useReceivers() {
  const [receivers, setReceivers] = useState<Receiver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReceivers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getReceivers();
      setReceivers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch receivers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceivers();
  }, []);

  const addReceiver = async (input: ReceiverInput) => {
    const newReceiver = await createReceiver(input);
    setReceivers((prev) => [newReceiver, ...prev]);
    return newReceiver;
  };

  const editReceiver = async (id: string, input: ReceiverInput) => {
    const updated = await updateReceiver(id, input);
    setReceivers((prev) => prev.map((r) => (r.id === id ? updated : r)));
    return updated;
  };

  const removeReceiver = async (id: string) => {
    await deleteReceiver(id);
    setReceivers((prev) => prev.filter((r) => r.id !== id));
  };

  return {
    receivers,
    loading,
    error,
    refetch: fetchReceivers,
    addReceiver,
    editReceiver,
    removeReceiver,
  };
}

export function useReceiver(id: string) {
  const [receiver, setReceiver] = useState<ReceiverDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReceiver = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getReceiver(id);
      setReceiver(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch receiver');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchReceiver();
    }
  }, [id]);

  return {
    receiver,
    loading,
    error,
    refetch: fetchReceiver,
  };
}
