import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { processDashboardData } from '../components/dashboard/utils/dataProcessing';

function describeError(e) {
  if (e.code === 'ECONNABORTED') {
    return { title: 'The server took too long to answer', body: 'It may be waking up. Try again in a few seconds.' };
  }
  const status = e.response?.status;
  if (status === 401) {
    return { title: 'Your session has expired', body: 'Sign in again to load your transactions.', auth: true };
  }
  if (status === 404) {
    return { title: 'Transactions could not be found', body: 'The analysis endpoint did not respond. Try again later.' };
  }
  if (status >= 500) {
    return { title: 'The server ran into a problem', body: 'Nothing is wrong on your side. Try again in a moment.' };
  }
  return { title: 'Could not reach the server', body: 'Check your connection, then try again.' };
}

/**
 * Loads the curated transactions once for the whole signed-in app, so moving
 * between sections never refetches. Analytics come from processDashboardData,
 * unchanged.
 */
export default function useDashboardData(token) {
  const [state, setState] = useState({ status: 'loading', analytics: null, error: null });

  const load = useCallback(async () => {
    if (!token) return;
    setState({ status: 'loading', analytics: null, error: null });
    try {
      const response = await api.get('/transactions/curated');
      const rows = Array.isArray(response.data) ? response.data : [];
      if (!rows.length) {
        setState({ status: 'empty', analytics: null, error: null });
        return;
      }
      setState({ status: 'ready', analytics: processDashboardData(rows), error: null });
    } catch (e) {
      setState({ status: 'error', analytics: null, error: describeError(e) });
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}
