import { useCallback } from 'react';
import { api } from '../api/client';
import type { ApiResponse } from '../types';

export function useApi() {
  const get = useCallback(<T = unknown>(url: string) => {
    return api.get<T>(url);
  }, []);

  const post = useCallback(<T = unknown>(url: string, body?: unknown) => {
    return api.post<T>(url, body);
  }, []);

  const put = useCallback(<T = unknown>(url: string, body?: unknown) => {
    return api.put<T>(url, body);
  }, []);

  const del = useCallback(<T = unknown>(url: string) => {
    return api.del<T>(url);
  }, []);

  const upload = useCallback(<T = unknown>(url: string, formData: FormData) => {
    return api.upload<T>(url, formData);
  }, []);

  return { get, post, put, del, upload };
}
