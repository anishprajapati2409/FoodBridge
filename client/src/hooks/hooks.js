import { useCallback, useEffect, useRef, useState } from 'react';

// Runs an async function when the component mounts (or deps change) and tracks loading/error
export function useFetch(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await fnRef.current());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, deps);
  return { data, loading, error, reload: load };
}

export function useDebounce(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

// Runs a button action, shows a success/error notice, then refreshes data
export function useAction() {
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);

  const run = async (key, fn, successText, after) => {
    setBusy(key);
    setNotice(null);
    try {
      await fn();
      setNotice({ type: 'success', text: successText });
      if (after) await after();
    } catch (e) {
      setNotice({ type: 'error', text: e.message });
      if (after) await after(); // data may have changed (e.g. 409), refresh anyway
    } finally {
      setBusy('');
    }
  };
  return { busy, notice, setNotice, run };
}
