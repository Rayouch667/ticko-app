'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import { GLOSSARY_ITEMS } from '@/data/glossaryData';
import { PipMascot } from '@/components/mascot/PipMascot';

export default function GlossaryPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [expandedId, setExpandedId] = useState<string | null>(GLOSSARY_ITEMS[0].id);

  const categories = ['Tous', 'Fondamentaux', 'Actions', 'ETFs', 'Psychologie'];

  const filteredItems = useMemo(() => {
    return GLOSSARY_ITEMS.filter((item) => {
      const matchCat =
        selectedCategory === 'Tous' || item.category === selectedCategory;
      const matchQuery =
        !search.trim() ||
        item.term.toLowerCase().includes(search.toLowerCase().trim()) ||
        item.tagline.toLowerCase().includes(search.toLowerCase().trim()) ||
        item.inPlainEnglish.toLowerCase().includes(search.toLowerCase().trim());
      return matchCat && matchQuery;
    });
  }, [search, selectedCategory]);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full flex flex-col">
      {/* Top Header */}
      <header className="bg-kubo-surface px-5 py-4 border-b-3 border-kubo-border sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-kubo-surface border-2 border-kubo-border border-b-4 border-b-kubo-shadow active:translate-y-1 active:border-b-2 transition-all text-kubo-text"
            aria-label="Retour à l'accueil"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
          </Link>
          <div>
            <h1 className="font-fredoka font-black text-xl text-kubo-text tracking-tight leading-none">
              Le Glossaire de Pip 📚
            </h1>
            <span className="text-[10px] font-extrabold text-kubo-green uppercase tracking-wider">
              10 Clés Pour Décoder La Finance
            </span>
          </div>
        </div>
      </header>

      <main className="p-4 sm:p-5 space-y-4">
        {/* Pip Intro */}
        <PipMascot
          mood="excited"
          message="Chaque terme financier compliqué cache en réalité une idée toute simple. Découvre-les avec mes exemples du quotidien !"
          size="md"
        />

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-kubo-muted absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[2.5]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un concept (ex: P/E, ETF, DCA...)"
            className="w-full bg-kubo-surface border-2 border-kubo-border border-b-4 border-b-kubo-shadow rounded-2xl pl-10 pr-4 py-3 text-xs sm:text-sm font-extrabold text-kubo-text placeholder:text-kubo-muted focus:outline-none focus:border-kubo-green focus:border-b-kubo-green-dark transition-all"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap border-2 select-none active:translate-y-0.5 transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-kubo-green text-white border-kubo-green-dark border-b-3'
                  : 'bg-kubo-surface text-kubo-muted border-kubo-border border-b-3 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Concept Cards List */}
        <div className="space-y-3 pt-1">
          {filteredItems.map((item) => {
            const isExpanded = expandedId === item.id;

            return (
              <div
                key={item.id}
                className="bg-kubo-surface rounded-2xl border-2 border-kubo-border border-b-4 border-b-kubo-shadow overflow-hidden transition-all duration-150"
              >
                {/* Accordion Trigger */}
                <button
                  onClick={() => toggleExpand(item.id)}
                  className="w-full p-4 text-left flex items-start justify-between gap-3 select-none active:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl p-2 rounded-xl bg-slate-100 border border-kubo-border flex-shrink-0">
                      {item.emoji}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-fredoka font-black text-base text-kubo-text">
                          {item.term}
                        </h3>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-kubo-muted border border-kubo-border">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-kubo-muted leading-snug">
                        {item.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="p-1.5 rounded-lg bg-slate-100 text-kubo-muted flex-shrink-0 mt-1">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 stroke-[2.5]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 stroke-[2.5]" />
                    )}
                  </div>
                </button>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 space-y-3 border-t border-kubo-border bg-slate-50/60 animate-[fadeIn_0.15s_ease-out]">
                    {/* En clair */}
                    <div className="p-3 rounded-xl bg-white border border-blue-100 shadow-sm">
                      <span className="text-[11px] font-black uppercase text-kubo-blue-dark block mb-1">
                        💡 En clair
                      </span>
                      <p className="text-xs sm:text-sm font-extrabold text-kubo-text leading-relaxed">
                        {item.inPlainEnglish}
                      </p>
                    </div>

                    {/* Exemple concret */}
                    <div className="p-3 rounded-xl bg-white border border-kubo-border shadow-sm">
                      <span className="text-[11px] font-black uppercase text-kubo-green-dark block mb-1">
                        🍕 Exemple du quotidien
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-kubo-text leading-relaxed">
                        {item.concreteExample}
                      </p>
                    </div>

                    {/* Piège à éviter */}
                    <div className="p-3 rounded-xl bg-kubo-yellow-soft border border-kubo-yellow shadow-sm flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-[#8F6400] flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[11px] font-black uppercase text-[#8F6400] block mb-0.5">
                          Le piège à éviter
                        </span>
                        <p className="text-xs font-extrabold text-[#5C4200] leading-snug">
                          {item.pipTrapWarning}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
