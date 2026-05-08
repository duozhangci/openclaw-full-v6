import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

interface Persona {
  user_id: string;
  name: string;
  birth_date?: string;
  gender?: string;
  traits: string[];
  zodiac_sign?: string;
  attachment_style?: string;
  behavior_profile?: Record<string, number>;
  decision_bias?: Record<string, any>;
}

export function usePersona(userId: string) {
  const [persona, setPersona] = useState<Persona | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildPersona = useCallback(async (data: {
    name: string;
    birth_date?: string;
    gender?: string;
    traits?: string[];
    communication_style?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.createPersona({ user_id: userId, ...data });
      setPersona(result);
      return result;
    } catch (e: any) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  return { persona, loading, error, buildPersona };
}

export function useAnalysis() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = useCallback(async (data: {
    user_id: string;
    target_name: string;
    message: string;
    context?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.analyze(data);
      setResult(res);
      return res;
    } catch (e: any) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, analyze };
}

export function useMemory(userId: string) {
  const [memories, setMemories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const store = useCallback(async (data: {
    target_name: string;
    content: string;
    emotion?: string;
    tags?: string[];
  }) => {
    setLoading(true);
    try {
      const result = await api.storeMemory({
        user_id: userId,
        ...data,
      });
      setMemories(prev => [result, ...prev]);
      return result;
    } catch (e) {
      console.error('Memory store error:', e);
      return null;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const search = useCallback(async (query: string, topK = 5) => {
    setLoading(true);
    try {
      const result = await api.searchMemory({
        user_id: userId,
        query,
        top_k: topK,
      });
      return result;
    } catch (e) {
      console.error('Memory search error:', e);
      return null;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  return { memories, loading, store, search };
}