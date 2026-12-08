import { useEffect, useMemo, useRef, useState } from 'react';
import { familyMembers, prompts, starterMemories } from './data';
import { generateStoryDraft } from './ai';

const Icon = ({ name, size = 18, strokeWidth = 1.8 }) => {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const paths = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9.5V21h14V9.5M9 21v-7h6v7"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    tree: <><path d="M12 21v-5M8 16h8M12 16l-5-5m5 5 5-5"/><circle cx="12" cy="5" r="3"/><circle cx="6" cy="10" r="2.5"/><circle cx="18" cy="10" r="2.5"/></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.8-.6a8 8 0 0 1-1.7 1l-.3 1.9h-2.8l-.3-1.9a8 8 0 0 1-1.7-1l-1.8.6-1.4-2.4L7.1 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.8.6a8 8 0 0 1 1.7-1l.3-1.9h2.8l.3 1.9a8 8 0 0 1 1.7 1l1.8-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z" transform="translate(-1 -1) scale(1.08)"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    heart: <path d="M20.8 8.8c0 5.3-8.8 11-8.8 11s-8.8-5.7-8.8-11A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.8 2.4Z"/>,
    camera: <><path d="M4 7h3l1.5-2h7L17 7h3v12H4z"/><circle cx="12" cy="13" r="3.5"/></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 17v4h14v-4"/></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/></>,
    mic: <><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5V22m4-15h8"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    dots: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
    leaf: <><path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-7 10-16Z"/><path d="M4 21c3-5 7-8 12-11"/></>
  };
  return <svg {...common}>{paths[name] || paths.spark}</svg>;
};

const Logo = () => (
  <div className="brand-lockup">
    <div className="brand-mark" aria-hidden="true"><span /><span /><i /></div>
    <div><div className="brand-name">нить<span>.</span></div><div className="brand-caption">поколений</div></div>
  </div>
);

const navItems = [
  { id: 'overview', label: 'Обзор', icon: 'home' },
  { id: 'chronicle', label: 'Хроника', icon: 'clock' },
  { id: 'family', label: 'Семейное древо', icon: 'tree' },
  { id: 'studio', label: 'Мастерская историй', icon: 'spark' }
];

const pageTitles = {
  overview: ['Ваш семейный архив', 'Обзор'],
  chronicle: ['Все важное — в одной истории', 'Семейная хроника'],
  family: ['Люди, из которых складывается история', 'Семейное древо'],
  studio: ['Сохраните то, что хочется передать дальше', 'Мастерская историй'],
  settings: ['Бережно к памяти и личным данным', 'Настройки пространства']
};

function Avatar({ initials, tone = 'peach', size = 'normal', className = '' }) {
  return <div className={`avatar avatar-${tone} avatar-${size} ${className}`}>{initials}</div>;
}

function SectionHeading({ eyebrow, title, action, onAction }) {
  return <div className="section-heading"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2></div>{action && <button className="text-action" onClick={onAction}>{action}<Icon name="arrow" size={15}/></button>}</div>;
}

function MemoryCard({ memory, onOpen, compact = false }) {
  return (
    <button className={`memory-card ${compact ? 'memory-card-compact' : ''}`} onClick={() => onOpen(memory)}>
      <div className={`memory-art art-${memory.color || 'peach'}`}>
        <div className="art-grain" />
        <span className="art-date">{memory.year || '••••'}</span>
        <span className="art-orbit orbit-one"/><span className="art-orbit orbit-two"/>
        <div className="art-initials">{memory.initials || '✳'}</div>
        <span className="art-sparkle">✳</span>
        <span className="art-caption">{memory.category || 'Семейная история'}</span>
      </div>
      <div className="memory-card-body">
        <div className="memory-meta"><span>{memory.date || 'Сохранено недавно'}</span><span className="meta-dot"/>{memory.person || 'Без имени'}</div>
        <h3>{memory.title}</h3>
        <p>{memory.excerpt || memory.details || 'История сохранена в семейной хронике.'}</p>
        <div className="memory-card-footer"><span className="memory-kind"><Icon name="book" size={13}/>{memory.category || 'Воспоминание'}</span><span className="round-arrow"><Icon name="arrow" size={14}/></span></div>
      </div>
    </button>
  );
}

function Modal({ children, onClose, wide = false }) {
  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className={`modal-panel ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true">{children}</div></div>;
}

function App() {
  const [page, setPage] = useState('overview');
  const [memories, setMemories] = useState(() => {
    try {
      const saved = localStorage.getItem('nit-pokoleniy-memories');
      return saved ? JSON.parse(saved) : starterMemories;
    } catch { return starterMemories; }
  });
  const [showComposer, setShowComposer] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Все истории');
  const [toast, setToast] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [form, setForm] = useState({ title: '', person: '', year: '', category: 'Семейные традиции', details: '', prompt: '' });
  const [photo, setPhoto] = useState('');
  const [draft, setDraft] = useState('');
  const [showDraft, setShowDraft] = useState(false);
  const fileRef = useRef(null);
  const searchInputRef = useRef(null);
  const [profileName, setProfileName] = useState('Александр');

  useEffect(() => {
    try { localStorage.setItem('nit-pokoleniy-memories', JSON.stringify(memories)); } catch { setToast('Хранилище браузера заполнено. Удалите часть фото.'); }
  }, [memories]);
  useEffect(() => {
    const onShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPage('chronicle');
        window.requestAnimationFrame(() => searchInputRef.current?.focus());
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredMemories = useMemo(() => memories.filter((item) => {
    const matchesText = [item.title, item.person, item.excerpt, item.category, item.year].join(' ').toLowerCase().includes(search.toLowerCase());
    return matchesText && (category === 'Все истории' || item.category === category);
  }), [memories, search, category]);

  const changePage = (next) => { setPage(next); setMobileNav(false); setSelectedMemory(null); };
  const openComposer = (prompt = '') => {
    setForm({ title: '', person: '', year: '', category: 'Семейные традиции', details: '', prompt });
    setPhoto(''); setDraft(''); setShowDraft(false); setShowComposer(true);
  };
  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const handlePhoto = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setToast('Пожалуйста, выберите изображение.'); return; }
    if (file.size > 2 * 1024 * 1024) { setToast('Для демоверсии размер фотографии — до 2 МБ.'); return; }
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.onerror = () => setToast('Не удалось прочитать изображение.');
    reader.readAsDataURL(file);
  };

  const makeDraft = () => {
    setDraft(generateStoryDraft(form));
    setShowDraft(true);
  };

  const saveMemory = () => {
    if (!form.title.trim() || !form.details.trim()) { setToast('Добавьте название и несколько строк воспоминания.'); return; }
    const item = {
      id: `m-${Date.now()}`,
      title: form.title.trim(), person: form.person.trim() || 'Родной человек', relation: '', year: form.year.trim() || String(new Date().getFullYear()),
      date: new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(new Date()),
      category: form.category, excerpt: form.details.trim(), color: ['peach', 'blue', 'lilac', 'sage'][memories.length % 4], initials: (form.person.trim() || 'СЯ').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase(),
      photo: photo || '', tags: ['моя история']
    };
    setMemories((current) => [item, ...current]);
    setShowComposer(false); setPage('chronicle'); setSearch(''); setCategory('Все истории'); setToast('История бережно сохранена в хронике.');
  };

  const deleteMemory = (id) => {
    setMemories((current) => current.filter((item) => item.id !== id));
    setSelectedMemory(null); setToast('История удалена из этого браузера.');
  };

  const restoreExamples = () => {
    setMemories(starterMemories); setToast('Примеры историй восстановлены.');
  };

  const exportArchive = () => {
    const blob = new Blob([JSON.stringify({ title: 'Нить поколений', exportedAt: new Date().toISOString(), memories }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'nit-pokoleniy-archive.json'; a.click(); URL.revokeObjectURL(url);
    setToast('Архив подготовлен для сохранения.');
  };

  const pageHeader = pageTitles[page] || pageTitles.overview;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="sidebar-top"><Logo/><button className="mobile-close icon-button" onClick={() => setMobileNav(false)} aria-label="Закрыть меню"><Icon name="close"/></button></div>
        <div className="side-label">ПРОСТРАНСТВО</div>
        <nav className="side-nav" aria-label="Главная навигация">
          {navItems.map((item) => <button key={item.id} className={`nav-item ${page === item.id ? 'nav-item-active' : ''}`} onClick={() => changePage(item.id)}><Icon name={item.icon}/><span>{item.label}</span>{item.id === 'chronicle' && <span className="nav-count">{memories.length}</span>}</button>)}
        </nav>
        <div className="sidebar-divider"/>
        <div className="side-label">ВАША СЕМЬЯ</div>
        <button className="family-switcher" onClick={() => changePage('family')}><div className="family-stack"><Avatar initials="АП" tone="gold" size="tiny"/><Avatar initials="МС" tone="blue" size="tiny"/><Avatar initials="ОМ" tone="lilac" size="tiny"/></div><span><b>Семья Морозовых</b><small>6 человек · пример</small></span><Icon name="chevron" size={15}/></button>
        <div className="sidebar-bottom">
          <div className="quote-note"><span className="quote-mark">“</span><p>Пока мы помним — история продолжается.</p><span className="quote-author">СЕМЕЙНАЯ МУДРОСТЬ</span><div className="quote-thread"/></div>
          <button className={`nav-item ${page === 'settings' ? 'nav-item-active' : ''}`} onClick={() => changePage('settings')}><Icon name="settings"/><span>Настройки</span></button>
          <div className="sidebar-profile"><Avatar initials="АМ" tone="ink"/><div><b>{profileName} Морозов</b><small>Хранитель архива</small></div><button className="tiny-more" onClick={() => changePage('settings')} aria-label="Настройки профиля"><Icon name="dots"/></button></div>
        </div>
      </aside>

      {mobileNav && <button className="mobile-scrim" aria-label="Закрыть меню" onClick={() => setMobileNav(false)}/>}

      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left"><button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Открыть меню"><Icon name="menu"/></button><div className="breadcrumb"><span>МОЯ СЕМЬЯ</span><i>/</i><b>{pageHeader[1].toUpperCase()}</b></div></div>
          <div className="topbar-actions"><div className="privacy-indicator"><span className="privacy-dot"/><span>ЛИЧНОЕ ПРОСТРАНСТВО</span></div><button className="top-add" onClick={() => openComposer()}><Icon name="plus" size={16}/> <span>Новая история</span></button><Avatar initials="АМ" tone="ink"/></div>
        </header>

        <main className="page-wrap">
          {page === 'overview' && <>
            <div className="welcome-row"><div><div className="eyebrow">{pageHeader[0].toUpperCase()} <span className="eyebrow-line"/></div><h1>Добро пожаловать<br/><em>домой, {profileName}.</em></h1><p className="welcome-copy">Здесь важное не теряется во времени.<br/>Каждая история — ещё одна нить, которая соединяет вас.</p></div><div className="welcome-aside"><span className="handwritten">с любовью,<br/>для своих</span><svg viewBox="0 0 130 72" aria-hidden="true"><path d="M3 53C25 12 48 11 67 34S99 70 127 14"/><path d="M3 53C29 70 45 4 75 29S101 65 127 14"/></svg></div></div>

            <section className="hero-panel">
              <div className="hero-copy"><div className="hero-overline"><span className="hero-star">✳</span> СЕМЕЙНЫЙ АРХИВ НОВОГО ВРЕМЕНИ</div><h2>Истории, которые<br/><em>держат нас вместе.</em></h2><p>Собирайте голоса, фотографии и маленькие детали жизни. Чтобы близкие оставались рядом — сквозь годы и расстояния.</p><button className="hero-button" onClick={() => openComposer()}>Сохранить воспоминание <Icon name="arrow" size={16}/></button><div className="hero-footnote"><span className="hero-footnote-line"/> ВАША ПАМЯТЬ. ВАШИ ПРАВИЛА.</div></div>
              <div className="hero-art" aria-hidden="true"><div className="hero-halo halo-a"/><div className="hero-halo halo-b"/><div className="hero-sun"/><svg className="hero-thread" viewBox="0 0 500 430" preserveAspectRatio="xMidYMid meet"><path className="thread-path thread-path-one" d="M-20 305C65 297 43 118 160 145s98 197 190 135 48-191 190-181"/><path className="thread-path thread-path-two" d="M-15 325C61 351 93 183 166 188s102 160 176 112 56-153 195-139"/><path className="thread-path thread-path-three" d="M28 52c88 75 65 195 157 199s133-128 210-83 30 134 125 170"/></svg><div className="hero-node node-a"><Avatar initials="АП" tone="gold" size="large"/><span>бабушка</span></div><div className="hero-node node-b"><Avatar initials="МС" tone="blue" size="large"/><span>дедушка</span></div><div className="hero-node node-c"><Avatar initials="ОМ" tone="lilac" size="large"/><span>мама</span></div><div className="hero-node node-d"><Avatar initials="АМ" tone="ink" size="large"/><span>вы</span></div><div className="hero-stamp"><span>СОХРАНЯЕМ</span><b>тепло</b><span>ПОКОЛЕНИЙ</span></div></div>
              <div className="hero-corner">01 <span>—</span> 04</div>
            </section>

            <div className="stats-row"><div className="stat-item"><span className="stat-icon stat-icon-peach"><Icon name="book"/></span><div><strong>{memories.length.toString().padStart(2, '0')}</strong><span>историй сохранено</span></div></div><div className="stat-item"><span className="stat-icon stat-icon-blue"><Icon name="tree"/></span><div><strong>06</strong><span>человек в древе</span></div></div><div className="stat-item"><span className="stat-icon stat-icon-lilac"><Icon name="heart"/></span><div><strong>03</strong><span>поколения рядом</span></div></div><div className="stat-note"><span className="stat-note-star">✳</span><span>Маленькие истории<br/>создают большую память.</span></div></div>

            <div className="overview-content"><section className="recent-section"><SectionHeading eyebrow="СЛЕДЫ ВРЕМЕНИ" title="Недавно сохранено" action="Вся хроника" onAction={() => changePage('chronicle')}/><div className="memory-grid">{memories.slice(0, 2).map((memory) => <MemoryCard key={memory.id} memory={memory} onOpen={setSelectedMemory}/>)}</div></section><aside className="side-rail"><div className="prompt-card"><div className="prompt-card-top"><span className="prompt-icon"><Icon name="spark"/></span><span>ВОПРОС ДНЯ · № 08</span></div><div className="prompt-ornament">“</div><h3>{prompts[0]}</h3><p>Иногда одна деталь возвращает целую эпоху. Запишите её — пока помните.</p><button onClick={() => openComposer(prompts[0])}>Ответить историей <Icon name="arrow" size={15}/></button><div className="prompt-line"/></div><div className="people-peek"><div className="people-peek-heading"><span>ВАШИ ЛЮДИ</span><button onClick={() => changePage('family')}>Смотреть древо <Icon name="arrow" size={13}/></button></div><div className="people-peek-list">{familyMembers.slice(1, 4).map((person) => <button className="person-row" key={person.id} onClick={() => { setSelectedMember(person); }}><Avatar initials={person.initials} tone={person.tone}/><span><b>{person.name} {person.surname}</b><small>{person.relation}</small></span><Icon name="chevron" size={14}/></button>)}</div></div></aside></div>
          </>}

          {page === 'chronicle' && <>
            <div className="page-intro"><div><div className="eyebrow">{pageHeader[0].toUpperCase()}</div><h1>Время хранит<br/><em>то, что важно.</em></h1><p>Необязательно помнить всё. Достаточно сохранить самое дорогое.</p></div><div className="intro-counter"><strong>{memories.length.toString().padStart(2, '0')}</strong><span>историй<br/>в архиве</span></div></div>
            <div className="chronicle-tools"><label className="search-box"><Icon name="search"/><input ref={searchInputRef} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Найти имя, год или воспоминание..."/><kbd>⌘ K</kbd></label><button className="outline-button" onClick={() => openComposer()}><Icon name="plus" size={16}/> Добавить историю</button></div>
            <div className="filter-row">{['Все истории', ...Array.from(new Set(memories.map((item) => item.category)))].map((item) => <button key={item} className={`filter-chip ${category === item ? 'filter-chip-active' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}</div>
            {filteredMemories.length ? <div className="chronicle-grid">{filteredMemories.map((memory) => <MemoryCard key={memory.id} memory={memory} onOpen={setSelectedMemory}/>)}</div> : <div className="empty-state"><span>✳</span><h3>Пока здесь тихо</h3><p>Попробуйте изменить поиск или сохраните первую историю.</p><button className="primary-button" onClick={() => openComposer()}>Создать воспоминание <Icon name="arrow" size={15}/></button></div>}
            <div className="archive-note"><Icon name="lock" size={15}/><span>Ваши записи хранятся в этом браузере. Экспортируйте архив, чтобы создать резервную копию.</span><button onClick={exportArchive}>Экспортировать <Icon name="download" size={14}/></button></div>
          </>}

          {page === 'family' && <>
            <div className="page-intro family-intro"><div><div className="eyebrow">{pageHeader[0].toUpperCase()}</div><h1>Мы — продолжение<br/><em>чьей-то истории.</em></h1><p>Каждое имя здесь — целая жизнь. Нажмите на человека, чтобы сохранить то, что знаете о нём.</p></div><div className="tree-seal"><Icon name="tree" size={28}/><span>3 поколения</span></div></div>
            <div className="tree-board"><div className="tree-board-head"><div><span className="eyebrow">СЕМЕЙНОЕ ДРЕВО</span><h2>Морозовы</h2></div><span className="tree-legend"><i/> Связь поколений</span></div><div className="family-tree">
              <div className="tree-generation"><div className="generation-label">I · СТАРШЕЕ ПОКОЛЕНИЕ</div><div className="tree-people one-person"><button className="tree-person" onClick={() => setSelectedMember(familyMembers[0])}><Avatar initials="ЕМ" tone="rose" size="tree"/><span><b>Екатерина</b><small>Морозова</small><em>1918—2001</em></span><i className="person-pin"/></button></div></div>
              <div className="tree-connector connector-down"><span/></div>
              <div className="tree-generation"><div className="generation-label">II · БАБУШКИ И ДЕДУШКИ</div><div className="tree-people two-people">{familyMembers.slice(1, 3).map((person) => <button className="tree-person" key={person.id} onClick={() => setSelectedMember(person)}><Avatar initials={person.initials} tone={person.tone} size="tree"/><span><b>{person.name}</b><small>{person.surname}</small><em>{person.years}</em></span><i className="person-pin"/></button>)}</div></div>
              <div className="tree-connector connector-split"><span/><span/></div>
              <div className="tree-generation"><div className="generation-label">III · РОДИТЕЛИ</div><div className="tree-people two-people">{familyMembers.slice(3, 5).map((person) => <button className="tree-person" key={person.id} onClick={() => setSelectedMember(person)}><Avatar initials={person.initials} tone={person.tone} size="tree"/><span><b>{person.name}</b><small>{person.surname}</small><em>{person.years}</em></span><i className="person-pin"/></button>)}</div></div>
              <div className="tree-connector connector-down"><span/></div>
              <div className="tree-generation"><div className="generation-label">IV · НОВАЯ ГЛАВА</div><div className="tree-people one-person"><button className="tree-person tree-person-you" onClick={() => setSelectedMember(familyMembers[5])}><Avatar initials="АМ" tone="ink" size="tree"/><span><b>Александр</b><small>Морозов · Вы</small><em>2006 —</em></span><i className="person-pin"/></button></div></div>
            </div><div className="tree-board-foot"><span>✳</span> Древо — это живая карта связей. Дополняйте её именами, историями и голосами.</div></div>
            <div className="family-bottom"><div className="family-bottom-icon"><Icon name="heart" size={21}/></div><div><b>Знаете историю, которой здесь ещё нет?</b><p>Добавьте воспоминание о близком человеке — так семейное древо станет объёмнее.</p></div><button className="outline-button" onClick={() => openComposer()}>Добавить историю <Icon name="arrow" size={15}/></button></div>
          </>}

          {page === 'studio' && <>
            <div className="page-intro studio-intro"><div><div className="eyebrow">{pageHeader[0].toUpperCase()}</div><h1>У каждой семьи<br/><em>есть своя вселенная.</em></h1><p>Начните с детали, фразы или фотографии. Мы поможем бережно оформить воспоминание.</p></div><div className="studio-orbit"><div className="studio-orbit-core">✳</div><span className="studio-orbit-label">ВАША<br/>ИСТОРИЯ</span></div></div>
            <div className="studio-layout"><section className="studio-form-card"><div className="form-card-head"><span className="eyebrow">НОВАЯ ЗАПИСЬ · 01</span><span className="form-save-note"><i/> Черновик сохраняется здесь</span></div><h2>С чего всё началось?</h2><p className="form-lead">Не ищите идеальные слова. Важнее — ваши настоящие воспоминания.</p><div className="form-grid"><label className="field-label field-full">Название истории<input value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="Например, лето на даче у бабушки"/></label><label className="field-label">О ком эта история?<input value={form.person} onChange={(e) => setField('person', e.target.value)} placeholder="Имя близкого человека"/></label><label className="field-label">Примерный год<input value={form.year} onChange={(e) => setField('year', e.target.value)} placeholder="Например, 1998"/></label><label className="field-label field-full">Тема истории<select value={form.category} onChange={(e) => setField('category', e.target.value)}><option>Семейные традиции</option><option>Письма и документы</option><option>Важные моменты</option><option>Детство и взросление</option><option>Семейные рецепты</option><option>Путешествия</option></select></label><label className="field-label field-full">Расскажите, что помните<textarea rows="5" value={form.details} onChange={(e) => setField('details', e.target.value)} placeholder="Место, голоса, запахи, смешные детали... Всё, что хочется оставить."/></label></div><div className="form-bottom"><button className={`upload-tile ${photo ? 'upload-tile-added' : ''}`} onClick={() => fileRef.current?.click()}><span className="upload-symbol"><Icon name={photo ? 'check' : 'image'}/></span><span><b>{photo ? 'Фотография добавлена' : 'Добавить фотографию'}</b><small>JPG или PNG · до 2 МБ</small></span><Icon name="plus" size={15}/></button><input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => handlePhoto(e.target.files?.[0])}/>{photo && <img className="photo-preview" src={photo} alt="Предпросмотр загруженной фотографии"/>}<button className="primary-button" onClick={saveMemory}>Сохранить в хронику <Icon name="arrow" size={15}/></button></div></section>
              <aside className="studio-aside"><div className="ai-card"><div className="ai-card-orbit"/><div className="ai-card-head"><span className="ai-icon"><Icon name="spark"/></span><span>БЕРЕЖНЫЙ РЕДАКТОР</span><span className="demo-pill">ДЕМО</span></div><h3>Не знаете,<br/>с чего начать?</h3><p>Ответьте на один вопрос — и редактор поможет превратить заметки в связный черновик истории.</p><div className="ai-question">{prompts[2]}</div><button className="ai-use-prompt" onClick={() => setField('prompt', prompts[2])}>Взять этот вопрос <Icon name="arrow" size={14}/></button><button className="ai-generate" onClick={makeDraft}><Icon name="spark" size={15}/> Создать черновик</button><div className="ai-disclaimer">Демонстрационный режим: текст собирается локально по шаблону, без обращения к внешней ИИ-модели.</div></div><div className="studio-tips"><span className="eyebrow">МАЛЕНЬКАЯ ПОДСКАЗКА</span><h3>Сохраняйте детали.</h3><p>«Мы часто ездили к морю» — это начало. «Папа всегда брал с собой термос с чаем» — уже история.</p><span className="tips-doodle">⌁</span></div></aside></div>
            {showDraft && <div className="draft-panel"><div className="draft-head"><div><span className="eyebrow">ВАШ ЧЕРНОВИК</span><h2>История обрела форму.</h2></div><button className="icon-button" onClick={() => setShowDraft(false)} aria-label="Закрыть черновик"><Icon name="close"/></button></div><pre>{draft}</pre><button className="outline-button" onClick={() => { setField('details', draft); setShowDraft(false); setToast('Черновик добавлен в поле истории.'); }}>Использовать в истории <Icon name="arrow" size={15}/></button></div>}
          </>}

          {page === 'settings' && <>
            <div className="page-intro settings-intro"><div><div className="eyebrow">{pageHeader[0].toUpperCase()}</div><h1>Память любит<br/><em>бережное отношение.</em></h1><p>Управляйте своим архивом и выбирайте, как хранить семейные истории.</p></div><div className="settings-lock"><Icon name="lock" size={30}/><span>ВАШИ ДАННЫЕ<br/>ПОД ВАШИМ КОНТРОЛЕМ</span></div></div>
            <div className="settings-grid"><section className="settings-card"><div className="settings-card-icon"><Icon name="lock"/></div><div><h3>Локальное хранение</h3><p>В демоверсии истории и фотографии сохраняются в хранилище текущего браузера. Они не отправляются на сервер.</p></div><span className="settings-status"><i/> ВКЛЮЧЕНО</span></section><section className="settings-card"><div className="settings-card-icon"><Icon name="download"/></div><div><h3>Резервная копия</h3><p>Скачайте JSON-файл с записями, чтобы перенести архив или сохранить его отдельно.</p><button className="text-action" onClick={exportArchive}>Скачать архив <Icon name="arrow" size={14}/></button></div></section><section className="settings-card"><div className="settings-card-icon"><Icon name="book"/></div><div><h3>Демонстрационные истории</h3><p>Верните исходные примеры, если хотите снова посмотреть возможности интерфейса.</p><button className="text-action" onClick={restoreExamples}>Восстановить примеры <Icon name="arrow" size={14}/></button></div></section><section className="settings-card settings-danger"><div className="settings-card-icon"><Icon name="close"/></div><div><h3>Очистить локальный архив</h3><p>Удалит ваши записи из этого браузера. Перед очисткой рекомендуем экспортировать резервную копию.</p><button className="danger-action" onClick={() => { if (window.confirm('Удалить все сохранённые истории из этого браузера? Это действие нельзя отменить.')) { setMemories([]); setToast('Локальный архив очищен.'); } }}>Удалить все истории</button></div></section></div>
            <div className="ethics-note"><Icon name="heart"/><div><b>Принцип проекта</b><p>Семейная память принадлежит людям, которые ею делятся. Публикация чужих фотографий, писем и историй должна происходить только с согласия их владельцев или законных представителей.</p></div></div>
          </>}

          <footer className="page-footer"><Logo/><span>СОЗДАНО, ЧТОБЫ ВАЖНОЕ ОСТАВАЛОСЬ РЯДОМ</span><span>© НИТЬ ПОКОЛЕНИЙ · ДЕМО-ПРОТОТИП</span></footer>
        </main>
      </div>

      {showComposer && <Modal onClose={() => setShowComposer(false)} wide><div className="composer-modal"><div className="modal-topline"><span className="eyebrow">НОВАЯ ГЛАВА СЕМЕЙНОЙ ИСТОРИИ</span><button className="icon-button" onClick={() => setShowComposer(false)} aria-label="Закрыть"><Icon name="close"/></button></div><div className="modal-title"><span className="modal-sun">✳</span><h2>Сохранить<br/><em>воспоминание.</em></h2><p>Начните с малого. Даже несколько строк могут стать важной частью семейной истории.</p></div><div className="form-grid modal-form-grid"><label className="field-label field-full">Название истории<input autoFocus value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="О чём хочется рассказать?"/></label><label className="field-label">Чей это рассказ?<input value={form.person} onChange={(e) => setField('person', e.target.value)} placeholder="Имя близкого человека"/></label><label className="field-label">Год или период<input value={form.year} onChange={(e) => setField('year', e.target.value)} placeholder="Например, 1987"/></label><label className="field-label field-full">Ваше воспоминание<textarea rows="4" value={form.details} onChange={(e) => setField('details', e.target.value)} placeholder="Расскажите своими словами..."/></label></div><div className="modal-actions"><button className="text-action" onClick={() => { setShowComposer(false); changePage('studio'); setForm((current) => ({ ...current, prompt: current.prompt })); }}>Открыть мастерскую историй <Icon name="arrow" size={14}/></button><button className="primary-button" onClick={saveMemory}>Сохранить историю <Icon name="arrow" size={15}/></button></div></div></Modal>}

      {selectedMemory && <Modal onClose={() => setSelectedMemory(null)}><div className="detail-modal"><div className={`detail-art art-${selectedMemory.color || 'peach'}`}><span className="art-date">{selectedMemory.year}</span><div className="detail-art-initials">{selectedMemory.initials || '✳'}</div><button className="detail-close icon-button" onClick={() => setSelectedMemory(null)} aria-label="Закрыть"><Icon name="close"/></button></div>{selectedMemory.photo && <img className="detail-photo" src={selectedMemory.photo} alt="Фотография к воспоминанию"/>}<div className="detail-content"><div className="eyebrow">{selectedMemory.category || 'СЕМЕЙНАЯ ИСТОРИЯ'} <span className="eyebrow-line"/></div><h2>{selectedMemory.title}</h2><div className="detail-byline"><Avatar initials={selectedMemory.initials || '✳'} tone={selectedMemory.color || 'peach'}/><span><b>{selectedMemory.person}</b><small>{selectedMemory.date} · {selectedMemory.year}</small></span></div><p className="detail-text">{selectedMemory.excerpt || selectedMemory.details}</p><div className="detail-footer"><span><Icon name="lock" size={14}/> Только в вашем архиве</span><button className="danger-link" onClick={() => deleteMemory(selectedMemory.id)}>Удалить историю</button></div></div></div></Modal>}

      {selectedMember && <Modal onClose={() => setSelectedMember(null)}><div className="member-modal"><div className="member-modal-top"><span className="eyebrow">ЧЕЛОВЕК В СЕМЕЙНОЙ ИСТОРИИ</span><button className="icon-button" onClick={() => setSelectedMember(null)} aria-label="Закрыть"><Icon name="close"/></button></div><div className="member-portrait"><Avatar initials={selectedMember.initials} tone={selectedMember.tone} size="portrait"/><span className="portrait-orbit"/></div><div className="member-info"><span className="member-relation">{selectedMember.relation}</span><h2>{selectedMember.name}<br/><em>{selectedMember.surname}</em></h2><span className="member-years">{selectedMember.years}</span><p>{selectedMember.note}</p><button className="primary-button" onClick={() => { setSelectedMember(null); openComposer(`Что вы помните о ${selectedMember.name}?`); setField('person', `${selectedMember.name} ${selectedMember.surname}`); }}>Сохранить историю об этом человеке <Icon name="arrow" size={15}/></button></div></div></Modal>}

      {toast && <div className="toast-message"><span><Icon name="check" size={15}/></span>{toast}</div>}
    </div>
  );
}

export default App;
