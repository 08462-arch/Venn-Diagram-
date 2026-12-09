import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { DEFAULT_WORD_BANK, GRAMMAR_PATTERNS } from '../data/wordBank';
import { VocabItem } from '../types/vennify';

interface WordBankPanelProps {
  customVocab: VocabItem[];
  onAddCustomVocab: (item: VocabItem) => void;
  onDeleteCustomVocab: (id: string) => void;
  onInsertPhraseToCanvas: (phrase: string, category: 'similarity' | 'difference') => void;
  onInsertPhraseToSummary: (phrase: string) => void;
}

export const WordBankPanel: React.FC<WordBankPanelProps> = ({
  customVocab,
  onAddCustomVocab,
  onDeleteCustomVocab,
  onInsertPhraseToCanvas,
  onInsertPhraseToSummary,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'similarity' | 'difference'>('all');
  const [expandedId, setExpandedId] = useState<string | null>('sim-both');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showGrammar, setShowGrammar] = useState(true);

  // Add vocab form states
  const [newPhrase, setNewPhrase] = useState('');
  const [newCategory, setNewCategory] = useState<'similarity' | 'difference'>('similarity');
  const [newThai, setNewThai] = useState('');
  const [newExample, setNewExample] = useState('');
  const [formError, setFormError] = useState('');

  const allVocab = useMemo(
    () => [...customVocab, ...DEFAULT_WORD_BANK],
    [customVocab]
  );

  const filteredVocab = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allVocab.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.phrase.toLowerCase().includes(q) ||
        item.thaiMeaning.toLowerCase().includes(q) ||
        item.example.toLowerCase().includes(q)
      );
    });
  }, [allVocab, activeCategory, searchQuery]);

  const similarities = filteredVocab.filter((v) => v.category === 'similarity');
  const differences = filteredVocab.filter((v) => v.category === 'difference');

  const handleCreateVocab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhrase.trim()) {
      setFormError('Please enter an English word or phrase.');
      return;
    }
    const item: VocabItem = {
      id: `custom_${Date.now().toString(36)}`,
      phrase: newPhrase.trim(),
      category: newCategory,
      thaiMeaning: newThai.trim() || 'คำศัพท์เพิ่มเติมของนักเรียน',
      example: newExample.trim() || `Example using "${newPhrase.trim()}".`,
      isCustom: true,
    };
    onAddCustomVocab(item);
    setNewPhrase('');
    setNewThai('');
    setNewExample('');
    setFormError('');
    setShowAddForm(false);
    setExpandedId(item.id);
  };

  const renderVocabList = (items: VocabItem[], heading: string, accent: 'green' | 'red') => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h4
            className={`text-xs font-bold tracking-wide ${
              accent === 'green' ? 'text-[#164232]' : 'text-[#B92B27]'
            }`}
          >
            {heading} ({items.length})
          </h4>
        </div>

        <div className="space-y-1.5">
          {items.map((item) => {
            const isOpen = expandedId === item.id;
            return (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/vennify-phrase', item.phrase);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                className={`rounded-xl border transition-colors bg-white ${
                  isOpen
                    ? accent === 'green'
                      ? 'border-[#164232]/40 shadow-2xs'
                      : 'border-[#B92B27]/40 shadow-2xs'
                    : 'border-[#164232]/12 hover:border-[#164232]/25'
                }`}
              >
                <div className="flex items-center gap-1.5 px-2.5 py-2">
                  <GripVertical
                    className="w-3.5 h-3.5 text-[#88998E] shrink-0 cursor-grab"
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                    className="flex-1 text-left flex items-center justify-between gap-2 min-w-0 cursor-pointer"
                  >
                    <span className="text-xs font-semibold text-[#17261E] truncate">
                      {item.phrase}
                    </span>
                    <span className="text-[11px] text-[#5C6F63] truncate max-w-[115px]">
                      {item.thaiMeaning}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onInsertPhraseToCanvas(item.phrase, item.category)}
                    title="Insert onto canvas"
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold shrink-0 cursor-pointer transition-colors ${
                      accent === 'green'
                        ? 'bg-[#164232]/10 text-[#164232] hover:bg-[#164232] hover:text-white'
                        : 'bg-[#B92B27]/10 text-[#B92B27] hover:bg-[#B92B27] hover:text-white'
                    }`}
                  >
                    + Add
                  </button>
                </div>

                {isOpen && (
                  <div className="px-3 pb-3 pt-1.5 border-t border-[#164232]/10 text-xs space-y-2 bg-[#FBF8F1]/60 rounded-b-xl">
                    <div>
                      <span className="text-[11px] font-semibold text-[#5C6F63]">
                        Thai meaning:{' '}
                      </span>
                      <span className="text-[#17261E] font-medium">
                        {item.thaiMeaning}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#344B3E] leading-relaxed italic">
                      “{item.example}”
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          onInsertPhraseToCanvas(item.phrase, item.category)
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#164232] text-white text-[11px] font-semibold hover:bg-[#1E5631] cursor-pointer"
                      >
                        Add to Canvas
                      </button>
                      <button
                        type="button"
                        onClick={() => onInsertPhraseToSummary(item.phrase)}
                        className="px-2.5 py-1 rounded-lg border border-[#164232]/20 bg-white text-[#164232] text-[11px] font-semibold hover:bg-[#F3EFE4] cursor-pointer"
                      >
                        Add to Summary
                      </button>
                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomVocab(item.id)}
                          aria-label="Delete custom phrase"
                          className="ml-auto p-1 rounded-md text-[#B92B27] hover:bg-[#B92B27]/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[#164232] flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#C9942D]" />
            <span>COMPARE &amp; CONTRAST WORD BANK</span>
          </h3>
        </div>
        <p className="text-[11px] text-[#4A5E52] mt-1">
          Click a phrase for its Thai meaning and example, or drag it straight onto the
          canvas.
        </p>
      </div>

      {/* Search & Add Vocab */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#5C6F63] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search English or Thai..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#164232]/15 bg-white text-xs text-[#17261E] placeholder:text-[#788A7E] focus:outline-none focus:border-[#164232]"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-0.5 bg-[#EFECE3] rounded-lg">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'similarity', label: 'Similar' },
                { id: 'difference', label: 'Different' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  activeCategory === tab.id
                    ? 'bg-white text-[#164232] shadow-2xs'
                    : 'text-[#4A5E52] hover:text-[#164232]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="px-2.5 py-1.5 rounded-lg bg-[#164232] text-white text-[11px] font-semibold hover:bg-[#1E5631] flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3 h-3" />
            <span>Add Word</span>
          </button>
        </div>
      </div>

      {/* Add Vocabulary Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateVocab}
          className="p-3 rounded-xl bg-white border border-[#164232]/20 space-y-2.5"
        >
          <div className="text-xs font-bold text-[#164232]">
            Add Your Own Vocabulary
          </div>
          <input
            type="text"
            value={newPhrase}
            onChange={(e) => setNewPhrase(e.target.value)}
            placeholder="English phrase (e.g., Even though)"
            className="w-full px-2.5 py-1.5 rounded-lg border border-[#164232]/20 text-xs focus:outline-none focus:border-[#164232]"
          />
          <select
            value={newCategory}
            onChange={(e) =>
              setNewCategory(e.target.value as 'similarity' | 'difference')
            }
            className="w-full px-2.5 py-1.5 rounded-lg border border-[#164232]/20 text-xs bg-white focus:outline-none"
          >
            <option value="similarity">Category: Similarities</option>
            <option value="difference">Category: Differences</option>
          </select>
          <input
            type="text"
            value={newThai}
            onChange={(e) => setNewThai(e.target.value)}
            placeholder="Thai meaning (e.g., แม้ว่า)"
            className="w-full px-2.5 py-1.5 rounded-lg border border-[#164232]/20 text-xs focus:outline-none focus:border-[#164232]"
          />
          <input
            type="text"
            value={newExample}
            onChange={(e) => setNewExample(e.target.value)}
            placeholder="Example sentence..."
            className="w-full px-2.5 py-1.5 rounded-lg border border-[#164232]/20 text-xs focus:outline-none focus:border-[#164232]"
          />
          {formError && <p className="text-[11px] text-[#B92B27]">{formError}</p>}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-[#164232] text-white text-xs font-semibold cursor-pointer"
            >
              Save Phrase
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg border border-[#164232]/15 text-xs text-[#4A5E52] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Word Bank Sections */}
      <div className="space-y-4">
        {renderVocabList(similarities, 'SIMILARITIES', 'green')}
        {renderVocabList(differences, 'DIFFERENCES', 'red')}
        {filteredVocab.length === 0 && (
          <div className="p-4 rounded-xl bg-white border border-[#164232]/10 text-center text-xs text-[#5C6F63]">
            No vocabulary matches “{searchQuery}”.
          </div>
        )}
      </div>

      {/* Grammar Support Section */}
      <div className="rounded-xl border border-[#C9942D]/35 bg-[#FEF9EC] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowGrammar((v) => !v)}
          className="w-full px-3 py-2.5 flex items-center justify-between text-left cursor-pointer"
        >
          <span className="font-display text-xs font-bold text-[#70551B]">
            Grammar Support &amp; Sentence Patterns
          </span>
          {showGrammar ? (
            <ChevronUp className="w-4 h-4 text-[#70551B]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#70551B]" />
          )}
        </button>

        {showGrammar && (
          <div className="px-3 pb-3 space-y-2 border-t border-[#C9942D]/20 pt-2">
            {GRAMMAR_PATTERNS.map((gp) => (
              <div
                key={gp.id}
                className="p-2.5 rounded-lg bg-white border border-[#C9942D]/25 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase ${
                      gp.category === 'similarity'
                        ? 'text-[#164232]'
                        : 'text-[#B92B27]'
                    }`}
                  >
                    {gp.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => onInsertPhraseToSummary(gp.pattern)}
                    className="text-[10px] font-semibold text-[#164232] hover:underline cursor-pointer"
                  >
                    Use in Summary
                  </button>
                </div>
                <div className="text-xs font-bold text-[#17261E]">{gp.pattern}</div>
                <div className="text-[11px] text-[#5C6F63]">{gp.thaiHint}</div>
                <div className="text-[11px] text-[#344B3E] italic">
                  Ex: {gp.example}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
