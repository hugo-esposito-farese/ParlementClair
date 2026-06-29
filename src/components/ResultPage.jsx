import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const LEVELS = [
  {
    key: 'kid',
    label: "J'ai 10 ans",
    desc: 'Expliqué simplement',
    emoji: '🧒',
    border: '#F59E0B',
    bg: '#FFFBEB',
    color: '#92400E',
  },
  {
    key: 'citizen',
    label: 'Citoyen ordinaire',
    desc: "L'essentiel en clair",
    emoji: '🧑',
    border: '#10B981',
    bg: '#F0FDF4',
    color: '#065F46',
  },
  {
    key: 'expert',
    label: 'Je veux les détails',
    desc: 'Analyse juridique complète',
    emoji: '📚',
    border: '#002395',
    bg: '#EEF2FF',
    color: '#001A6E',
  },
];

export default function ResultPage({ results, query, onBack }) {
  const [activeLevel, setActiveLevel] = useState(null);

  const { beforeAfter, proscons, kid, citizen, expert } = results;
  const levelContent = { kid, citizen, expert };

  return (
    <div className="min-h-screen flex flex-col">
      <Tricolor />

      {/* Sticky header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-gray-400 hover:text-blue-900 text-sm font-medium transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour
          </button>
          <div className="h-4 w-px bg-gray-200" />
          <span className="font-bold text-sm" style={{ color: '#001A6E' }}>
            Parlement<span style={{ color: '#ED2939' }}>Clair</span>
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-10 flex flex-col gap-10">

        {/* Law title */}
        <div
          className="bg-white rounded-2xl shadow-sm border border-gray-100 px-8 py-6"
          style={{ borderLeft: '4px solid #002395' }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#002395' }}>
            Loi analysée
          </p>
          <h1 className="text-2xl font-bold leading-tight" style={{ color: '#001A6E' }}>{query}</h1>
          <p className="text-xs text-gray-400 mt-2">
            Analyse générée par IA · Non constitutive d'un avis juridique
          </p>
        </div>

        {/* Before / After table */}
        <Section icon="📊" title="Tableau Avant / Après">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="grid grid-cols-3 text-sm font-semibold text-white" style={{ background: '#002395' }}>
              <div className="px-6 py-4 border-r border-blue-700">Thème</div>
              <div className="px-6 py-4 border-r border-blue-700">Avant la loi</div>
              <div className="px-6 py-4">Après la loi</div>
            </div>
            {beforeAfter.rows.map((row, i) => (
              <div
                key={i}
                className={`grid grid-cols-3 text-sm border-t border-gray-100 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}
              >
                <div className="px-6 py-4 font-semibold text-gray-800 border-r border-gray-100">{row.theme}</div>
                <div className="px-6 py-4 text-gray-500 border-r border-gray-100">{row.avant}</div>
                <div className="px-6 py-4 text-gray-800">{row.apres}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* For / Against */}
        <Section icon="⚖️" title="Arguments pour et contre">
          <div className="grid grid-cols-2 gap-6">
            <ArgColumn title="Pour" items={proscons.for} positive />
            <ArgColumn title="Contre" items={proscons.against} positive={false} />
          </div>
        </Section>

        {/* Explanation levels */}
        <Section icon="💬" title="Choisissez votre niveau d'explication">
          <div className="grid grid-cols-3 gap-4 mb-5">
            {LEVELS.map((level) => {
              const active = activeLevel === level.key;
              return (
                <button
                  key={level.key}
                  onClick={() => setActiveLevel(active ? null : level.key)}
                  className="rounded-2xl p-5 text-left transition-all duration-150 border-2 bg-white"
                  style={active ? { background: level.bg, borderColor: level.border } : { borderColor: '#E5E7EB' }}
                >
                  <div className="text-2xl mb-3">{level.emoji}</div>
                  <p className="font-semibold text-sm">{level.label}</p>
                  <p className="text-xs mt-1 text-gray-400">{level.desc}</p>
                </button>
              );
            })}
          </div>

          {activeLevel && (
            <ExplanationPanel
              level={LEVELS.find((l) => l.key === activeLevel)}
              content={levelContent[activeLevel]}
            />
          )}
        </Section>
      </main>

      <footer className="text-center text-xs text-gray-400 py-6 border-t border-gray-100 bg-white">
        ParlementClair · Analyse par Claude (Anthropic) · 2024
      </footer>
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

function Section({ icon, title, children }) {
  return (
    <section>
      <h2 className="flex items-center gap-2 text-base font-bold mb-4" style={{ color: '#001A6E' }}>
        <span>{icon}</span> {title}
      </h2>
      {children}
    </section>
  );
}

function ArgColumn({ title, items, positive }) {
  const color = positive ? '#16A34A' : '#DC2626';
  const bg = positive ? '#F0FDF4' : '#FEF2F2';
  const border = positive ? '#BBF7D0' : '#FECACA';
  const icon = positive ? '✓' : '✗';

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ background: bg, borderColor: border }}>
      <div
        className="px-5 py-3 border-b font-semibold text-sm flex items-center gap-2"
        style={{ borderColor: border, color }}
      >
        <span
          className="w-5 h-5 rounded-full bg-white flex items-center justify-center text-xs font-bold"
          style={{ color }}
        >
          {icon}
        </span>
        {title}
      </div>
      <div className="p-4 flex flex-col gap-4">
        {items.map((item, i) => (
          <div key={i}>
            <p className="text-sm font-semibold text-gray-800 mb-0.5">{item.title}</p>
            <p className="text-sm text-gray-600 leading-snug">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExplanationPanel({ level, content }) {
  return (
    <div
      className="rounded-2xl border-2 p-8"
      style={{ background: level.bg, borderColor: level.border }}
    >
      <div className="flex items-center gap-3 mb-5">
        <span className="text-3xl">{level.emoji}</span>
        <div>
          <h3 className="font-bold text-lg" style={{ color: level.color }}>{level.label}</h3>
          <p className="text-xs text-gray-400">{level.desc}</p>
        </div>
      </div>
      <div className="prose prose-sm max-w-none" style={{ color: level.color }}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h2: ({ children }) => (
              <h2 className="text-base font-bold mt-5 mb-2" style={{ color: level.color }}>{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-sm font-semibold mt-4 mb-1" style={{ color: level.color }}>{children}</h3>
            ),
            p: ({ children }) => <p className="mb-3 leading-relaxed">{children}</p>,
            strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
            ul: ({ children }) => <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>,
            li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
