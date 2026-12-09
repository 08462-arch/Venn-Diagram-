import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Download,
  FolderOpen,
  Layers,
  PenTool,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { ProjectTemplate, STARTER_TEMPLATES } from '../data/templates';
import { VennProject } from '../types/vennify';

interface WelcomeViewProps {
  savedProject: VennProject | null;
  savedAt: string | null;
  onResumeSaved: () => void;
  onStartCustom: (
    subjectA: string,
    subjectB: string,
    groupName: string,
    studentNames: string
  ) => void;
  onSelectTemplate: (template: ProjectTemplate) => void;
  onOpenQrModal: () => void;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  savedProject,
  savedAt,
  onResumeSaved,
  onStartCustom,
  onSelectTemplate,
  onOpenQrModal,
}) => {
  const [subjectA, setSubjectA] = useState('');
  const [subjectB, setSubjectB] = useState('');
  const [groupName, setGroupName] = useState('');
  const [studentNames, setStudentNames] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleQuickCreate = (e: React.FormEvent) => {
    e.preventDefault();
    onStartCustom(
      subjectA.trim() || 'Subject A',
      subjectB.trim() || 'Subject B',
      groupName.trim() || 'Group 1',
      studentNames.trim() || 'Student Names'
    );
  };

  const formattedSavedTime = savedAt
    ? new Date(savedAt).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="min-h-screen bg-[#FBF8F1] text-[#17261E] flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FBF8F1]/95 backdrop-blur-sm border-b border-[#164232]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-[#164232] whitespace-nowrap shrink-0"
          >
            VENNIFY
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#344B3E]">
            <a
              href="#quick-start"
              className="hover:text-[#164232] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Quick Start
            </a>
            <a
              href="#templates"
              className="hover:text-[#164232] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Templates
            </a>
            <a
              href="#english-toolkit"
              className="hover:text-[#164232] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              English Toolkit
            </a>
            <button
              type="button"
              onClick={onOpenQrModal}
              className="hover:text-[#164232] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Classroom QR
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                savedProject
                  ? onResumeSaved()
                  : onSelectTemplate(STARTER_TEMPLATES[0])
              }
              className="px-4 py-2 rounded-xl bg-[#164232] text-white text-sm font-semibold hover:bg-[#1E5631] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              {savedProject ? 'Open Studio' : 'Start Project'}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main id="top" className="flex-1">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy & Quick Builder */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-[#B92B27] tracking-wide mb-3">
                  English Writing Studio · Compare, Contrast &amp; Create
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#164232] leading-[1.12] tracking-tight max-w-2xl [text-wrap:balance]">
                  Turn two ideas into a clear, visual comparison.
                </h1>
                <p className="mt-4 text-base sm:text-lg text-[#3D5245] leading-relaxed max-w-xl">
                  Built for secondary school English classes. Organize similarities and
                  differences with interactive Venn circles, practice linking words with
                  Thai meanings, and write your summary paragraph in one workspace.
                </p>

                {savedProject && (
                  <div className="mt-6 p-4 rounded-2xl bg-white border border-[#164232]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#1E5631] font-semibold">
                        <FolderOpen className="w-4 h-4 shrink-0" />
                        <span>Saved in this browser</span>
                        {formattedSavedTime && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#5C6F63] font-normal">
                              {formattedSavedTime}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 font-display font-semibold text-base text-[#164232] truncate">
                        {savedProject.title} ({savedProject.pages.length}{' '}
                        {savedProject.pages.length === 1 ? 'page' : 'pages'})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onResumeSaved}
                      className="px-4 py-2.5 rounded-xl bg-[#C9942D] text-[#17261E] font-semibold text-sm hover:bg-[#b88524] transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Resume Work</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Interactive Quick-Start Form */}
              <form
                id="quick-start"
                onSubmit={handleQuickCreate}
                className="mt-7 p-5 sm:p-6 rounded-2xl bg-white border border-[#164232]/15 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-semibold text-[#164232]">
                    Create a New Venn Project
                  </h2>
                  <span className="text-xs text-[#5C6F63]">No account needed</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="subject-a"
                      className="block text-xs font-semibold text-[#164232] mb-1.5"
                    >
                      Subject A (Left Circle)
                    </label>
                    <input
                      id="subject-a"
                      type="text"
                      value={subjectA}
                      onChange={(e) => setSubjectA(e.target.value)}
                      placeholder="e.g., E-Books"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#164232]/20 bg-[#FBF8F1]/60 text-sm text-[#17261E] placeholder:text-[#788A7E] focus:outline-none focus:ring-2 focus:ring-[#1E5631]/30 focus:border-[#1E5631]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="subject-b"
                      className="block text-xs font-semibold text-[#B92B27] mb-1.5"
                    >
                      Subject B (Right Circle)
                    </label>
                    <input
                      id="subject-b"
                      type="text"
                      value={subjectB}
                      onChange={(e) => setSubjectB(e.target.value)}
                      placeholder="e.g., Paper Books"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#B92B27]/25 bg-[#FBF8F1]/60 text-sm text-[#17261E] placeholder:text-[#788A7E] focus:outline-none focus:ring-2 focus:ring-[#B92B27]/25 focus:border-[#B92B27]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="group-name"
                      className="block text-xs font-medium text-[#4A5E52] mb-1.5"
                    >
                      Group / Class Name
                    </label>
                    <input
                      id="group-name"
                      type="text"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      placeholder="e.g., M.3/2 Group A"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#164232]/15 bg-[#FBF8F1]/40 text-sm text-[#17261E] placeholder:text-[#788A7E] focus:outline-none focus:ring-2 focus:ring-[#1E5631]/25"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="student-names"
                      className="block text-xs font-medium text-[#4A5E52] mb-1.5"
                    >
                      Student Names
                    </label>
                    <input
                      id="student-names"
                      type="text"
                      value={studentNames}
                      onChange={(e) => setStudentNames(e.target.value)}
                      placeholder="e.g., Fah, Pim & Tle"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#164232]/15 bg-[#FBF8F1]/40 text-sm text-[#17261E] placeholder:text-[#788A7E] focus:outline-none focus:ring-2 focus:ring-[#1E5631]/25"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#164232] text-white font-semibold text-sm hover:bg-[#1E5631] transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <span>Start Creating</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenQrModal}
                    className="px-4 py-2.5 rounded-xl border border-[#164232]/20 bg-white text-[#164232] font-medium text-sm hover:bg-[#F3EFE4] transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Classroom QR Code</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Visual Showcase */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="relative flex-1 min-h-[300px] rounded-2xl overflow-hidden border border-[#164232]/15 bg-[#E9EFEA] shadow-sm">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/vennify_welcome_hero_1796834095187.jpg"
                    alt="Creative study desk with an open Venn diagram notebook, forest green and crimson pens, and brass compass"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#FBF8F1] via-[#EAF2EC] to-[#F9ECEA] text-center">
                    <div className="relative w-56 h-36">
                      <div className="absolute left-2 top-2 w-32 h-32 rounded-full border-4 border-[#164232] bg-[#1E5631]/15" />
                      <div className="absolute right-2 top-2 w-32 h-32 rounded-full border-4 border-[#B92B27] bg-[#B92B27]/15" />
                    </div>
                    <p className="mt-4 font-display font-semibold text-[#164232]">
                      Visual Venn Studio
                    </p>
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-[#4A5E52] px-1">
                <span>Interactive 2+ Circle Canvas</span>
                <span aria-hidden="true">·</span>
                <span>PNG &amp; Multi-Page PDF Export</span>
                <span aria-hidden="true">·</span>
                <span>Works Offline in Browser</span>
              </div>
            </div>
          </div>
        </section>

        {/* Starter Templates */}
        <section
          id="templates"
          className="border-t border-[#164232]/10 bg-white/70 py-14"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#164232]">
                  Starter Activity Templates
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-[#4A5E52]">
                  Pick a ready-made English lesson topic or begin with a blank two-circle
                  canvas.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {STARTER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onSelectTemplate(tpl)}
                  className="group text-left rounded-2xl bg-white border border-[#164232]/12 p-5 hover:border-[#164232]/35 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    {/* Mini Live Venn Preview */}
                    <div className="h-28 rounded-xl bg-[#FBF8F1] border border-[#164232]/10 flex items-center justify-center relative overflow-hidden mb-4">
                      <svg
                        viewBox="0 0 220 110"
                        className="w-44 h-24"
                        aria-hidden="true"
                      >
                        <circle
                          cx="82"
                          cy="55"
                          r="40"
                          fill="#1E5631"
                          fillOpacity="0.14"
                          stroke="#164232"
                          strokeWidth="2.5"
                        />
                        <circle
                          cx="138"
                          cy="55"
                          r="40"
                          fill="#B92B27"
                          fillOpacity="0.14"
                          stroke="#B92B27"
                          strokeWidth="2.5"
                        />
                        <text
                          x="62"
                          y="58"
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="600"
                          fill="#164232"
                        >
                          {tpl.subjectA.slice(0, 10)}
                        </text>
                        <text
                          x="158"
                          y="58"
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="600"
                          fill="#B92B27"
                        >
                          {tpl.subjectB.slice(0, 10)}
                        </text>
                      </svg>
                    </div>

                    <div className="text-xs font-medium text-[#70551B] mb-1">
                      {tpl.levelTag}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#164232] group-hover:text-[#B92B27] transition-colors">
                      {tpl.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#4A5E52] leading-relaxed">
                      {tpl.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#164232]/10 flex items-center justify-between text-xs font-semibold text-[#164232]">
                    <span>Use Template</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Studio Features & English Toolkit */}
        <section id="english-toolkit" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-white border border-[#164232]/12">
              <div className="w-10 h-10 rounded-xl bg-[#164232]/10 text-[#164232] flex items-center justify-center mb-4">
                <PenTool className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-semibold text-[#164232]">
                Full Creative Canvas
              </h3>
              <p className="mt-1.5 text-sm text-[#4A5E52] leading-relaxed">
                Move and resize Venn circles, style handwriting fonts, add stickers,
                connectors, shapes, images, and animated GIFs.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#164232]/12">
              <div className="w-10 h-10 rounded-xl bg-[#B92B27]/10 text-[#B92B27] flex items-center justify-center mb-4">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-semibold text-[#164232]">
                Word Bank + Thai Hints
              </h3>
              <p className="mt-1.5 text-sm text-[#4A5E52] leading-relaxed">
                Click Similarity and Difference phrases to view Thai meanings, grammar
                patterns, and insert them straight onto the canvas.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#164232]/12">
              <div className="w-10 h-10 rounded-xl bg-[#C9942D]/15 text-[#8A6112] flex items-center justify-center mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-semibold text-[#164232]">
                Multi-Page Activities
              </h3>
              <p className="mt-1.5 text-sm text-[#4A5E52] leading-relaxed">
                Build several Venn comparisons in one project with page thumbnails,
                duplication, reordering, and independent backgrounds.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#164232]/12">
              <div className="w-10 h-10 rounded-xl bg-[#1E5631]/10 text-[#1E5631] flex items-center justify-center mb-4">
                <Download className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-semibold text-[#164232]">
                PNG, PDF &amp; Print Export
              </h3>
              <p className="mt-1.5 text-sm text-[#4A5E52] leading-relaxed">
                Auto-saves locally in your browser and exports single pages as crisp PNGs
                or complete projects as multi-page PDFs.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#164232]/12 bg-white/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4A5E52]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#C9942D]" />
            <span>VENNIFY · Compare, Contrast &amp; Create</span>
          </div>
          <div>Saved locally on your device · No student login required</div>
        </div>
      </footer>
    </div>
  );
};
