import { useState, useEffect } from 'react';
import { getSuggestions } from '../lib/api';
import type { Suggestion } from '../types';

export function useSuggestions() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSuggestions = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSuggestions();
      setSuggestions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch suggestions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const filterByTags = (tags: string[]) => {
    if (tags.length === 0) return suggestions;
    return suggestions.filter((s) =>
      s.tags.some((tag) => tags.includes(tag))
    );
  };

  const filterByPrice = (minPrice?: number, maxPrice?: number) => {
    return suggestions.filter((s) => {
      if (!s.price) return true;
      if (minPrice && s.price < minPrice) return false;
      if (maxPrice && s.price > maxPrice) return false;
      return true;
    });
  };

  return {
    suggestions,
    loading,
    error,
    refetch: fetchSuggestions,
    filterByTags,
    filterByPrice,
  };
}
