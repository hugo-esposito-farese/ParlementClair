import { useState } from 'react';

const SUGGESTED_LAWS = [
  { label: 'Réforme des retraites 2023', query: 'Loi de réforme des retraites du 14 avril 2023', emoji: '👴' },
  { label: 'Passe sanitaire 2021', query: 'Loi du 5 août 2021 relative au passe sanitaire', emoji: '🏥' },
  { label: 'Loi SREN 2024', query: "Loi SREN du 21 mai 2024 sur la sécurisation et la régulation de l'espace numérique", emoji: '🌐' },
  { label: 'Loi PACTE 2019', query: 'Loi PACTE du 22 mai 2019 relative à la croissance et la transformation des entreprises', emoji: '📈' },
];

export default function SearchPage({ onSearch, error }) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (value.trim()) onSearch(value.trim());
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Tricolor />

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-20">
        <div className="w-full max-w-2xl flex flex-col items-center gap-10">

          {/* Brand */}
          <div className="text-center">
            <div className="inline-flex items-center gap-3 mb-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg"
                style={{ background: '#002395' }}
              >
                ⚖
              </div>
              <h1 className="text-4xl font-bold tracking-tight" style={{ color: '#001A6E' }}>
                Parlement<span style={{ color: '#ED2939' }}>Clair</span>
              </h1>
            </div>
            <p className="text-gray-500 text-lg">
              Comprenez n'importe quelle loi française, quel que soit votre niveau.
            </p>
          </div>

          {/* Search bar */}
          <form onSubmit={handleSubmit} className="w-full">
            <div
              className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3 shadow-md transition-all duration-200"
              style={{ outline: focused ? '2px solid #002395' : '2px solid transparent' }}
            >
              <svg className="w-5 h-5 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1116.65 16.65z" />
              </svg>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder="Ex : loi retraites 2023, loi PACTE, loi données personnelles…"
                className="flex-1 bg-transparent text-gray-800 placeholder-gray-400 text-base outline-none"
              />
              <button
                type="submit"
                disabled={!value.trim()}
                className="text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors shrink-0"
                style={{ background: value.trim() ? '#002395' : '#D1D5DB' }}
              >
                Analyser
              </button>
            </div>
          </form>

          {/* Suggested laws */}
          <div className="w-full">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3 text-center">
              Lois populaires
            </p>
            <div className="grid grid-cols-2 gap-3">
              {SUGGESTED_LAWS.map(({ label, query, emoji }) => (
                <button
                  key={query}
                  onClick={() => onSearch(query)}
                  className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5 text-left border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all group"
                >
                  <span className="text-2xl">{emoji}</span>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-blue-900 leading-snug flex-1">
                    {label}
                  </span>
                  <svg className="w-4 h-4 text-gray-300 group-hover:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="w-full bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
              <strong>Erreur :</strong> {error}
            </div>
          )}

          <p className="text-xs text-gray-400 text-center">
            Alimenté par Claude (Anthropic) · Les analyses ne constituent pas un avis juridique
          </p>
        </div>
      </div>
    </div>
  );
}

function Tricolor() {
  return (
    <div className="flex h-1.5 w-full">
      <div className="flex-1" style={{ background: '#002395' }} />
      <div className="flex-1 bg-white border-y border-gray-200" />
      <div className="flex-1" style={{ background: '#ED2939' }} />
    </div>
  );
}
