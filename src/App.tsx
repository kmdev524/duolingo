import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  FileText,
  Headphones,
  Image as ImageIcon,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  MessageSquare,
  Mic,
  MoreHorizontal,
  PenLine,
  Plus,
  Search,
  Settings,
  Sparkles,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  fallbackPracticeItems,
  getPracticeCatalog,
  type PracticeIconKey,
  type PracticeItem,
  type PracticeSection,
} from '@/lib/practiceCatalog';
import {
  addPracticeQuestion,
  fallbackPracticeQuestions,
  getPracticeQuestions,
  type NewPracticeQuestion,
  type PracticeQuestion,
} from '@/lib/practiceQuestions';

type View = 'practice' | 'dashboard' | 'mock-test' | 'results' | 'account';
type Filter = 'All' | PracticeSection;

type NavItem = {
  id: View;
  label: string;
  icon: LucideIcon;
};

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'practice', label: 'Practice', icon: Zap },
  { id: 'mock-test', label: 'Mock test', icon: FileText },
  { id: 'results', label: 'Results', icon: BarChart3 },
];

const iconMap: Record<PracticeIconKey, LucideIcon> = {
  search: Search,
  equals: MoreHorizontal,
  list: MoreHorizontal,
  headphones: Headphones,
  book: BookOpen,
  volume: Volume2,
  image: ImageIcon,
  pen: PenLine,
  mic: Mic,
  message: MessageSquare,
  file: FileText,
};

const iconTones = ['sky', 'violet', 'sand', 'teal', 'gold', 'blue', 'sage', 'coral', 'rose', 'plum', 'lavender', 'mint', 'orchid'];

function App() {
  const [activeView, setActiveView] = useState<View>('practice');
  const [activeFilter, setActiveFilter] = useState<Filter>('All');
  const [catalog, setCatalog] = useState<PracticeItem[]>(fallbackPracticeItems);
  const [questions, setQuestions] = useState<PracticeQuestion[]>(fallbackPracticeQuestions);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PracticeItem | null>(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAddQuestionOpen, setIsAddQuestionOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let isMounted = true;
    Promise.all([getPracticeCatalog(), getPracticeQuestions()]).then(([items, loadedQuestions]) => {
      if (isMounted) {
        setCatalog(items);
        setQuestions(loadedQuestions);
        setIsLoadingCatalog(false);
        setIsLoadingQuestions(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }
    const timeout = window.setTimeout(() => setNotice(''), 2800);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const filteredItems = useMemo(
    () => activeFilter === 'All' ? catalog : catalog.filter((item) => item.section === activeFilter),
    [activeFilter, catalog],
  );

  const questionsForSelectedItem = useMemo(
    () => selectedItem ? questions.filter((question) => question.practice_slug === selectedItem.slug) : [],
    [questions, selectedItem],
  );

  const activeQuestion = selectedItem && questionsForSelectedItem.length > 0
    ? questionsForSelectedItem[questionIndex % questionsForSelectedItem.length]
    : null;

  const handleNav = (view: View) => {
    setActiveView(view);
    setIsSidebarOpen(false);
  };

  const handleStartPractice = () => {
    const firstItem = catalog.find((item) => item.is_free) ?? catalog[0];
    if (firstItem) {
      const firstQuestionIndex = questions.findIndex((question) => question.practice_slug === firstItem.slug);
      setSelectedItem(firstItem);
      setQuestionNumber(1);
      setQuestionIndex(Math.max(0, firstQuestionIndex));
      setSelectedAnswer(null);
    }
  };

  const handleStartQuestion = (question: PracticeQuestion) => {
    const item = catalog.find((catalogItem) => catalogItem.slug === question.practice_slug);
    if (!item) {
      setNotice('This question type is not available right now.');
      return;
    }

    const itemQuestions = questions.filter((itemQuestion) => itemQuestion.practice_slug === item.slug);
    setSelectedItem(item);
    setQuestionNumber(1);
    setQuestionIndex(Math.max(0, itemQuestions.findIndex((itemQuestion) => itemQuestion.id === question.id)));
    setSelectedAnswer(null);
  };

  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleNextQuestion = () => {
    setQuestionNumber((current) => Math.min(15, current + 1));
    setQuestionIndex((current) => current + 1);
    setSelectedAnswer(null);
  };

  const handleAddQuestion = async (input: NewPracticeQuestion) => {
    try {
      const savedQuestion = await addPracticeQuestion(input);
      setQuestions((current) => [...current, savedQuestion]);
      setIsAddQuestionOpen(false);
      setNotice('Question added to the practice bank.');
    } catch {
      setNotice('We could not save that question. Please try again.');
    }
  };

  const handleLockedItem = (item: PracticeItem) => {
    setNotice(`${item.title} is included with Premium.`);
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-card">
          <div className="brand-card-top">
            <span>DET READY</span>
            <span className="brand-lines" />
          </div>
          <strong>Practice</strong>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="nav-group">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${activeView === item.id ? 'nav-item-active' : ''}`}
                  onClick={() => handleNav(item.id)}
                >
                  <span className={`nav-icon nav-icon-${item.id}`}><Icon size={16} strokeWidth={2.2} /></span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="nav-bottom">
            <button className={`nav-item ${activeView === 'account' ? 'nav-item-active' : ''}`} onClick={() => handleNav('account')}>
              <span className="nav-icon nav-icon-account"><Settings size={16} strokeWidth={2.2} /></span>
              <span>Account</span>
            </button>

            <button className="offer-card" onClick={() => setIsUpgradeOpen(true)}>
              <span className="eyebrow">STUDENT OFFER</span>
              <strong>10% off the DET</strong>
              <span>Save on your official Duolingo English Test booking.</span>
              <span className="offer-link">Claim discount <ArrowRight size={12} /></span>
            </button>
          </div>
        </nav>

        <div className="sidebar-footer">
          <span>Powered by <strong>DET Ready</strong></span>
          <span>v2.2.10</span>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setIsSidebarOpen((open) => !open)} aria-label="Open navigation">
            <Menu size={21} />
          </button>
          <span className="topbar-title">{activeView === 'mock-test' ? 'Mock test' : activeView === 'results' ? 'Results' : activeView === 'account' ? 'Account' : activeView === 'dashboard' ? 'Dashboard' : 'Practice'}</span>
          <div className="topbar-actions">
            <button className="upgrade-pill" onClick={() => setIsUpgradeOpen(true)}><Sparkles size={13} /> Upgrade</button>
            <button className="avatar-button" onClick={() => handleNav('account')} aria-label="Open account">KO</button>
          </div>
        </header>

        <main className="content-area">
          {activeView === 'practice' && (
            <PracticeView
              activeFilter={activeFilter}
              catalog={filteredItems}
              allCatalog={catalog}
              questions={questions}
              isLoading={isLoadingCatalog}
              isLoadingQuestions={isLoadingQuestions}
              onFilterChange={setActiveFilter}
              onStart={handleStartPractice}
              onStartQuestion={handleStartQuestion}
              onAddQuestion={() => setIsAddQuestionOpen(true)}
              onUpgrade={() => setIsUpgradeOpen(true)}
              onLockedItem={handleLockedItem}
            />
          )}
          {activeView === 'dashboard' && <DashboardView onStart={handleStartPractice} onNavigate={handleNav} />}
          {activeView === 'mock-test' && <MockTestView onUpgrade={() => setIsUpgradeOpen(true)} onStart={handleStartPractice} />}
          {activeView === 'results' && <ResultsView onStart={handleStartPractice} />}
          {activeView === 'account' && <AccountView onUpgrade={() => setIsUpgradeOpen(true)} />}
        </main>
      </div>

      {notice && <div className="toast"><CircleHelp size={16} /> {notice}</div>}

      {isUpgradeOpen && (
        <UpgradeModal onClose={() => setIsUpgradeOpen(false)} />
      )}

      {isAddQuestionOpen && (
        <AddQuestionModal
          catalog={catalog}
          onClose={() => setIsAddQuestionOpen(false)}
          onSubmit={handleAddQuestion}
        />
      )}

      {selectedItem && activeQuestion && (
        <PracticeModal
          item={selectedItem}
          question={activeQuestion}
          questionNumber={questionNumber}
          selectedAnswer={selectedAnswer}
          onClose={() => setSelectedItem(null)}
          onAnswer={handleAnswer}
          onNext={handleNextQuestion}
        />
      )}
    </div>
  );
}

type PracticeViewProps = {
  activeFilter: Filter;
  catalog: PracticeItem[];
  allCatalog: PracticeItem[];
  questions: PracticeQuestion[];
  isLoading: boolean;
  isLoadingQuestions: boolean;
  onFilterChange: (filter: Filter) => void;
  onStart: () => void;
  onStartQuestion: (question: PracticeQuestion) => void;
  onAddQuestion: () => void;
  onUpgrade: () => void;
  onLockedItem: (item: PracticeItem) => void;
};

function PracticeView({ activeFilter, catalog, allCatalog, questions, isLoading, isLoadingQuestions, onFilterChange, onStart, onStartQuestion, onAddQuestion, onUpgrade, onLockedItem }: PracticeViewProps) {
  const filters: Filter[] = ['All', 'Reading', 'Writing', 'Listening', 'Speaking'];

  return (
    <div className="practice-view">
      <section className="page-intro">
        <span className="eyebrow green">PRACTICE MODE</span>
        <h1>Drill one question type at a time</h1>
        <p>No timer, no pressure of a full test. Answer, see the correct answer instantly, then go again.</p>
      </section>

      <section className="sampler-banner">
        <div className="sampler-copy">
          <span className="eyebrow green">FREE PLAN</span>
          <h2>Try the practice sampler</h2>
          <p>Try out 15 DET practice questions! Upgrade at any time to practice dedicated question types, unlock AI feedback, and take full mock tests.</p>
          <div className="sampler-actions">
            <button className="primary-button" onClick={onStart}>Start practicing <ArrowRight size={16} /></button>
            <button className="outline-button" onClick={onUpgrade}><Sparkles size={14} /> Go Premium</button>
          </div>
        </div>
        <div className="question-counter">
          <strong>15</strong>
          <span>free questions left</span>
          <span className="counter-track"><span /></span>
        </div>
      </section>

      <div className="filter-tabs" role="tablist" aria-label="Practice types">
        {filters.map((filter) => (
          <button
            key={filter}
            className={activeFilter === filter ? 'filter-tab filter-tab-active' : 'filter-tab'}
            onClick={() => onFilterChange(filter)}
            role="tab"
            aria-selected={activeFilter === filter}
          >
            {filter}
          </button>
        ))}
      </div>

      <section className="practice-grid" aria-label="Practice question types">
        {isLoading && catalog.length === 0 ? (
          Array.from({ length: 6 }).map((_, index) => <div className="skeleton-card" key={index} />)
        ) : (
          catalog.map((item, index) => <PracticeCard item={item} index={index} key={item.slug} onClick={() => onLockedItem(item)} />)
        )}
      </section>

      <p className="catalog-note">Premium unlocks all 13 question types to drill individually, plus real AI feedback on every writing and speaking answer.</p>
      <QuestionBankPanel
        questions={questions}
        catalog={allCatalog}
        isLoading={isLoadingQuestions}
        onAddQuestion={onAddQuestion}
        onStartQuestion={onStartQuestion}
      />
    </div>
  );
}

type QuestionBankPanelProps = {
  questions: PracticeQuestion[];
  catalog: PracticeItem[];
  isLoading: boolean;
  onAddQuestion: () => void;
  onStartQuestion: (question: PracticeQuestion) => void;
};

function QuestionBankPanel({ questions, catalog, isLoading, onAddQuestion, onStartQuestion }: QuestionBankPanelProps) {
  const catalogNames = new Map(catalog.map((item) => [item.slug, item.title]));
  const visibleQuestions = questions.slice(0, 6);

  return (
    <section className="question-bank-panel" aria-labelledby="question-bank-title">
      <div className="question-bank-header">
        <div>
          <span className="eyebrow green">QUESTION BANK</span>
          <h2 id="question-bank-title">Practice from your saved questions</h2>
          <p>{questions.length} question{questions.length === 1 ? '' : 's'} available across your practice types.</p>
        </div>
        <button className="outline-button" onClick={onAddQuestion}><Plus size={14} /> Add question</button>
      </div>
      {isLoading ? (
        <div className="question-bank-loading">Loading your question bank…</div>
      ) : visibleQuestions.length > 0 ? (
        <div className="question-bank-list">
          {visibleQuestions.map((question) => (
            <button className="question-bank-row" key={question.id} onClick={() => onStartQuestion(question)}>
              <span className="question-bank-type">{catalogNames.get(question.practice_slug) ?? question.practice_slug}</span>
              <span className="question-bank-prompt">{question.prompt}</span>
              <ArrowRight size={15} />
            </button>
          ))}
        </div>
      ) : (
        <div className="question-bank-empty">Add your first question to start building a custom practice set.</div>
      )}
    </section>
  );
}

type PracticeCardProps = {
  item: PracticeItem;
  index: number;
  onClick: () => void;
};

function PracticeCard({ item, index, onClick }: PracticeCardProps) {
  const Icon = iconMap[item.icon_key];
  const tone = iconTones[index % iconTones.length];

  return (
    <button className="practice-card" onClick={onClick}>
      <span className={`practice-card-icon tone-${tone}`}><Icon size={20} strokeWidth={2.1} /></span>
      <span className="practice-card-copy">
        <span className="card-section">{item.section}</span>
        <strong>{item.title}</strong>
        <span className="card-status"><LockKeyhole size={10} /> {item.description}</span>
      </span>
      <LockKeyhole className="card-lock" size={14} />
    </button>
  );
}

function DashboardView({ onStart, onNavigate }: { onStart: () => void; onNavigate: (view: View) => void }) {
  return (
    <div className="secondary-view">
      <section className="page-intro">
        <span className="eyebrow green">YOUR PROGRESS</span>
        <h1>Keep your momentum going</h1>
        <p>A quick look at your DET preparation and the next best step.</p>
      </section>
      <div className="stat-grid">
        <div className="stat-card stat-card-green"><span>Practice streak</span><strong>4 days</strong><small>Best: 12 days</small></div>
        <div className="stat-card"><span>Questions answered</span><strong>38</strong><small>+12 this week</small></div>
        <div className="stat-card"><span>Estimated score</span><strong>115</strong><small>Based on recent work</small></div>
      </div>
      <section className="dashboard-panel">
        <div><span className="eyebrow green">UP NEXT</span><h2>Build your reading confidence</h2><p>Start with a short, pressure-free practice set and see your answers right away.</p></div>
        <button className="primary-button" onClick={onStart}>Start a session <ArrowRight size={16} /></button>
      </section>
      <section className="dashboard-panel recent-panel"><div><span className="eyebrow">RECENT ACTIVITY</span><h2>Read and Select</h2><p>Completed yesterday · 8 questions</p></div><button className="text-button" onClick={() => onNavigate('results')}>View results <ArrowRight size={15} /></button></section>
    </div>
  );
}

function MockTestView({ onUpgrade, onStart }: { onUpgrade: () => void; onStart: () => void }) {
  return (
    <div className="secondary-view">
      <section className="page-intro"><span className="eyebrow green">MOCK TEST</span><h1>See how ready you are</h1><p>Take a full-length practice test with realistic timing and scoring.</p></section>
      <div className="mock-hero"><div className="mock-hero-icon"><FileText size={25} /></div><div><span className="eyebrow green">PREMIUM FEATURE</span><h2>Full DET mock test</h2><p>Practice the full experience, review your results, and get a clearer target score.</p><button className="primary-button" onClick={onUpgrade}>Unlock mock tests <Sparkles size={15} /></button></div></div>
      <div className="mock-options"><div className="mock-option"><span>Practice test</span><strong>45 minutes</strong><small>Complete test format</small><LockKeyhole size={15} /></div><div className="mock-option"><span>Score review</span><strong>Detailed feedback</strong><small>Find your strongest areas</small><LockKeyhole size={15} /></div><div className="mock-option free-option" onClick={onStart}><span>Free sampler</span><strong>15 questions</strong><small>Try the experience now</small><ArrowRight size={16} /></div></div>
    </div>
  );
}

function ResultsView({ onStart }: { onStart: () => void }) {
  return (
    <div className="secondary-view">
      <section className="page-intro"><span className="eyebrow green">RESULTS</span><h1>Your practice snapshot</h1><p>Use your recent answers to decide what to work on next.</p></section>
      <div className="results-layout"><div className="score-card"><span className="eyebrow green">ESTIMATED SCORE</span><strong>115</strong><span className="score-change"><ArrowRight size={13} /> 6 points this month</span><div className="score-bars"><span style={{ height: '62%' }} /><span style={{ height: '74%' }} /><span style={{ height: '69%' }} /><span style={{ height: '84%' }} /><span style={{ height: '78%' }} /><span style={{ height: '92%' }} /></div></div><div className="results-card"><span className="eyebrow">SKILL BREAKDOWN</span><div className="skill-row"><span>Reading</span><div><i style={{ width: '78%' }} /></div><strong>120</strong></div><div className="skill-row"><span>Listening</span><div><i style={{ width: '64%' }} /></div><strong>110</strong></div><div className="skill-row"><span>Writing</span><div><i style={{ width: '71%' }} /></div><strong>115</strong></div><div className="skill-row"><span>Speaking</span><div><i style={{ width: '58%' }} /></div><strong>105</strong></div></div></div>
      <div className="dashboard-panel"><div><span className="eyebrow green">RECOMMENDED</span><h2>Practice speaking next</h2><p>It is the quickest opportunity to lift your overall score.</p></div><button className="primary-button" onClick={onStart}>Practice now <ArrowRight size={16} /></button></div>
    </div>
  );
}

function AccountView({ onUpgrade }: { onUpgrade: () => void }) {
  return (
    <div className="secondary-view"><section className="page-intro"><span className="eyebrow green">ACCOUNT</span><h1>Make this plan yours</h1><p>Manage your profile and choose the support that fits your study routine.</p></section><div className="account-card"><div className="account-avatar">KO</div><div><h2>Keep going, Kai</h2><p>Free plan · 15 sampler questions remaining</p></div><button className="outline-button" onClick={onUpgrade}><Sparkles size={14} /> Upgrade</button></div><div className="settings-list"><button><span><Settings size={17} /> Preferences</span><ChevronDown size={16} /></button><button><span><CircleHelp size={17} /> Help center</span><ChevronDown size={16} /></button></div></div>);
}

function UpgradeModal({ onClose }: { onClose: () => void }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><div className="upgrade-modal" role="dialog" aria-modal="true" aria-labelledby="upgrade-title" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose} aria-label="Close upgrade dialog"><X size={18} /></button><div className="modal-badge"><Sparkles size={17} /></div><span className="eyebrow green">PREMIUM PRACTICE</span><h2 id="upgrade-title">Make every practice session count</h2><p>Unlock all question types, full mock tests, and AI feedback designed around your answers.</p><div className="benefits"><span><Check size={14} /> All 13 question types</span><span><Check size={14} /> Unlimited practice sessions</span><span><Check size={14} /> AI feedback for writing and speaking</span></div><button className="primary-button modal-primary" onClick={onClose}>Continue to Premium <ArrowRight size={16} /></button><small>No commitment. Cancel anytime.</small></div></div>;
}

type AddQuestionModalProps = {
  catalog: PracticeItem[];
  onClose: () => void;
  onSubmit: (input: NewPracticeQuestion) => Promise<void>;
};

type QuestionDraft = {
  practice_slug: string;
  prompt: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  is_free: boolean;
};

function AddQuestionModal({ catalog, onClose, onSubmit }: AddQuestionModalProps) {
  const [draft, setDraft] = useState<QuestionDraft>(() => ({
    practice_slug: catalog[0]?.slug ?? '',
    prompt: '',
    options: ['', '', '', ''],
    correct_answer: '',
    explanation: '',
    is_free: true,
  }));
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const updateOption = (index: number, value: string) => {
    setDraft((current) => ({
      ...current,
      options: current.options.map((option, optionIndex) => optionIndex === index ? value : option),
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const answerOptions = draft.options.map((option) => option.trim()).filter(Boolean);
    const uniqueOptions = new Set(answerOptions);

    if (!draft.practice_slug || draft.prompt.trim().length < 10 || answerOptions.length < 2 || uniqueOptions.size !== answerOptions.length || !answerOptions.includes(draft.correct_answer.trim())) {
      setFormError('Add a clear prompt, at least two different choices, and select the correct answer.');
      return;
    }

    setIsSaving(true);
    setFormError('');
    await onSubmit({
      practice_slug: draft.practice_slug,
      prompt: draft.prompt.trim(),
      answer_options: answerOptions,
      correct_answer: draft.correct_answer.trim(),
      explanation: draft.explanation.trim() || 'Review the wording of the prompt and compare each answer choice carefully.',
      is_free: draft.is_free,
    });
    setIsSaving(false);
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="add-question-modal" onSubmit={handleSubmit}>
        <div className="practice-modal-top">
          <div><span className="eyebrow green">QUESTION BANK</span><h2 id="add-question-title">Add a practice question</h2></div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close add question dialog"><X size={18} /></button>
        </div>
        <div className="add-question-form">
          <label>Question type<select value={draft.practice_slug} onChange={(event) => setDraft((current) => ({ ...current, practice_slug: event.target.value }))}>{catalog.map((item) => <option key={item.slug} value={item.slug}>{item.title}</option>)}</select></label>
          <label>Prompt<textarea value={draft.prompt} onChange={(event) => setDraft((current) => ({ ...current, prompt: event.target.value }))} placeholder="Write the question learners should answer" rows={3} /></label>
          <div className="option-fields"><span className="form-label">Answer choices</span>{draft.options.map((option, index) => <input key={index} value={option} onChange={(event) => updateOption(index, event.target.value)} placeholder={`Choice ${index + 1}`} />)}</div>
          <label>Correct answer<select value={draft.correct_answer} onChange={(event) => setDraft((current) => ({ ...current, correct_answer: event.target.value }))}><option value="">Choose the correct answer</option>{draft.options.filter(Boolean).map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
          <label>Explanation<textarea value={draft.explanation} onChange={(event) => setDraft((current) => ({ ...current, explanation: event.target.value }))} placeholder="Explain why the answer is correct" rows={2} /></label>
          <label className="checkbox-field"><input type="checkbox" checked={draft.is_free} onChange={(event) => setDraft((current) => ({ ...current, is_free: event.target.checked }))} /><span>Include this question in the free sampler</span></label>
          {formError && <p className="form-error">{formError}</p>}
        </div>
        <div className="practice-modal-footer"><span>Saved questions are available immediately.</span><div className="modal-footer-actions"><button type="button" className="outline-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save question'} <Plus size={15} /></button></div></div>
      </form>
    </div>
  );
}

type PracticeModalProps = {
  item: PracticeItem;
  question: PracticeQuestion;
  questionNumber: number;
  selectedAnswer: string | null;
  onClose: () => void;
  onAnswer: (answer: string) => void;
  onNext: () => void;
};

function PracticeModal({ item, question, questionNumber, selectedAnswer, onClose, onAnswer, onNext }: PracticeModalProps) {
  const answered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === question.correct_answer;

  return <div className="modal-backdrop" role="presentation"><div className="practice-modal" role="dialog" aria-modal="true" aria-labelledby="practice-title"><div className="practice-modal-top"><div><span className="eyebrow green">{item.section.toUpperCase()} · QUESTION {questionNumber}</span><h2 id="practice-title">{item.title}</h2></div><button className="modal-close" onClick={onClose} aria-label="Close practice"><X size={18} /></button></div><div className="progress-track"><span style={{ width: `${Math.min(100, questionNumber * 6.67)}%` }} /></div><div className="question-panel"><span className="question-label">Choose the best answer</span><p className="question-text">{question.prompt}</p><div className="answer-grid">{question.answer_options.map((option) => <button key={option} className={`answer-option ${answered && option === question.correct_answer ? 'answer-correct' : ''} ${answered && option === selectedAnswer && option !== question.correct_answer ? 'answer-incorrect' : ''}`} onClick={() => onAnswer(option)}>{option}{answered && option === question.correct_answer && <Check size={16} />}</button>)}</div>{answered && <div className={`answer-feedback ${isCorrect ? '' : 'answer-feedback-wrong'}`}><Check size={16} /><span><strong>{isCorrect ? 'Nice work.' : 'Keep going.'}</strong> {question.explanation}</span></div>}</div><div className="practice-modal-footer"><span>{questionNumber} of 15 questions</span>{answered ? <button className="primary-button" onClick={onNext}>Next question <ArrowRight size={16} /></button> : <button className="outline-button" onClick={onClose}>Save for later</button>}</div></div></div>;
}

export default App;
