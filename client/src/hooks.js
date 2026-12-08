import { useEffect, useState } from 'react';
import api, { errMsg } from './api';

// Fetch several /analytics endpoints at once -> { name: data }
export function useMany(names) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const key = names.join(',');
  useEffect(() => {
    let live = true;
    Promise.all(names.map((n) => api.get('/analytics/' + n)))
      .then((r) => live && setD(Object.fromEntries(r.map((x, i) => [names[i], x.data]))))
      .catch((e) => live && setErr(errMsg(e) + ' — is the backend running?'));
    return () => { live = false; };
  }, [key]);
  return { d, err };
}
