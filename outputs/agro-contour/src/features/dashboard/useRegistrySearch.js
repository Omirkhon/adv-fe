import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchFields } from '../../app/registryStore.js';

export function useRegistrySearch(query, risk, protection, fieldCount) {
  const dispatch = useDispatch();
  const registry = useSelector(state => state.registry);
  const [attempt, setAttempt] = useState(0);
  const normalizedQuery = query.trim().toLocaleLowerCase('ru');

  useEffect(() => {
    let request;
    const timer = setTimeout(() => {
      request = dispatch(searchFields({ query: normalizedQuery, risk, protection }));
    }, 300);
    return () => {
      clearTimeout(timer);
      request?.abort();
    };
  }, [dispatch, normalizedQuery, risk, protection, fieldCount, attempt]);

  return { ...registry, retry: () => setAttempt(value => value + 1) };
}
