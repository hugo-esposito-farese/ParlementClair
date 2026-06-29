import { useState } from 'react';
import SearchPage from './components/SearchPage';
import ResultPage from './components/ResultPage';
import './index.css';

export default function App() {
  const [phase, setPhase] = useState('search'); // 'search' | 'loading' | 'result'
  const [results, setResults] = useState(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState(null);

  async function handleSearch(searchQuery) {
    console.log('[app] searching for:', searchQuery);
    setQuery(searchQuery);
    setPhase('loading');
    setError(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });

      console.log('[app] response status:', res.status);
      const data = await res.json();
      console.log('[app] response data keys:', Object.keys(data));

      if (!res.ok) {
        throw new Error(data.error || `Erreur HTTP ${res.status}`);
      }

      console.log('[app] beforeAfter rows:', data.beforeAfter?.rows?.length);
      console.log('[app] proscons for:', data.proscons?.for?.length, 'against:', data.proscons?.against?.length);

      setResults(data);
      setPhase('result');
    } catch (err) {
      console.error('[app] error:', err);
      setError(err.message);
      setPhase('search');
    }
  }

  return (
    <div className="min-h-screen" style={{ background: '#F0F2F8' }}>
      {phase === 'search' && <SearchPage onSearch={handleSearch} error={error} />}
      {phase === 'loading' && <LoadingScreen query={query} />}
      {phase === 'result' && <ResultPage results={results} query={query} onBack={() => setPhase('search')} />}
    </div>
  );
}

function LoadingScreen({ query }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6">
      <div className="flex gap-1 items-end h-10">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="w-2 rounded-full animate-bounce"
            style={{
              background: i < 2 ? '#002395' : i === 2 ? '#CCCCCC' : '#ED2939',
              height: `${20 + i * 8}px`,
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>
      <div className="text-center">
        <p className="text-lg font-semibold" style={{ color: '#001A6E' }}>Analyse en cours…</p>
        <p className="text-sm text-gray-400 mt-1 max-w-xs">« {query} »</p>
      </div>
    </div>
  );
}
