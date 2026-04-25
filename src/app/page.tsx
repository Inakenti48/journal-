"use client";

import { useState, useEffect, useCallback, useRef } from "react";

/* ========== TYPES ========== */
interface User {
  username: string;
  password: string;
}

interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  price: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

/* ========== THEME HOOK ========== */
function useTheme() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = localStorage.getItem("journal-theme") as "dark" | "light" | null;
    if (saved) setTheme(saved);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("journal-theme", theme);
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  return { theme, toggle };
}

/* ========== STARFIELD CANVAS ========== */
function StarField({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const starsRef = useRef<{ x: number; y: number; r: number; opacity: number; speed: number; twinkleSpeed: number; twinkleDir: number }[]>([]);

  useEffect(() => {
    if (!active) {
      cancelAnimationFrame(animRef.current);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Create stars
    const count = 400;
    if (starsRef.current.length === 0) {
      for (let i = 0; i < count; i++) {
        starsRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 2 + 0.3,
          opacity: Math.random() * 0.6 + 0.1,
          speed: Math.random() * 0.08 + 0.01,
          twinkleSpeed: Math.random() * 0.008 + 0.002,
          twinkleDir: Math.random() > 0.5 ? 1 : -1,
        });
      }
    }

    const stars = starsRef.current;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const s of stars) {
        // Twinkle
        s.opacity += s.twinkleSpeed * s.twinkleDir;
        if (s.opacity >= 0.7) { s.opacity = 0.7; s.twinkleDir = -1; }
        if (s.opacity <= 0.05) { s.opacity = 0.05; s.twinkleDir = 1; }

        // Slight drift
        s.x += s.speed * 0.3;
        s.y -= s.speed * 0.1;
        if (s.x > canvas.width + 5) s.x = -5;
        if (s.y < -5) s.y = canvas.height + 5;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${s.opacity})`;
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}

/* ========== THEME TOGGLE BUTTON ========== */
function ThemeToggle({ theme, onToggle }: { theme: string; onToggle: () => void }) {
  return (
    <button className="theme-toggle" onClick={onToggle} title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}>
      {theme === "dark" ? "\u2600\uFE0F" : "\uD83C\uDF19"}
    </button>
  );
}

/* ========== AUTH COMPONENT ========== */
function AuthPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [signupName, setSignupName] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupError, setSignupError] = useState("");

  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError("");
    if (!signupName.trim() || !signupPassword.trim()) {
      setSignupError("Заполните все поля");
      return;
    }
    const users: User[] = JSON.parse(localStorage.getItem("journal-users") || "[]");
    if (users.find((u) => u.username === signupName)) {
      setSignupError("Это имя уже занято");
      return;
    }
    const newUser: User = { username: signupName, password: signupPassword };
    users.push(newUser);
    localStorage.setItem("journal-users", JSON.stringify(users));
    localStorage.setItem("journal-current-user", JSON.stringify(newUser));
    onLogin(newUser);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginName.trim() || !loginPassword.trim()) {
      setLoginError("Заполните все поля");
      return;
    }
    const users: User[] = JSON.parse(localStorage.getItem("journal-users") || "[]");
    const found = users.find((u) => u.username === loginName && u.password === loginPassword);
    if (!found) {
      setLoginError("Неверное имя или пароль");
      return;
    }
    localStorage.setItem("journal-current-user", JSON.stringify(found));
    onLogin(found);
  };

  return (
    <div className="auth-page">
      <div className="auth-main">
        <input type="checkbox" id="chk" aria-hidden="true" />
        <div className="signup">
          <form onSubmit={handleSignup}>
            <label htmlFor="chk" className="form-label" aria-hidden="true">Регистрация</label>
            <input className="form-input" type="text" placeholder="Имя пользователя" value={signupName} onChange={(e) => setSignupName(e.target.value)} />
            <input className="form-input" type="password" placeholder="Пароль" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} />
            <div className="auth-error">{signupError}</div>
            <button type="submit" className="form-btn">Зарегистрироваться</button>
          </form>
        </div>
        <div className="login">
          <form onSubmit={handleLogin}>
            <label htmlFor="chk" className="form-label" aria-hidden="true">Вход</label>
            <input className="form-input" type="text" placeholder="Имя пользователя" value={loginName} onChange={(e) => setLoginName(e.target.value)} />
            <input className="form-input" type="password" placeholder="Пароль" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
            <div className="auth-error-login">{loginError}</div>
            <button type="submit" className="form-btn">Войти</button>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ========== PRODUCT JOURNAL COMPONENT ========== */
function ProductJournal({ user, onLogout }: { user: User; onLogout: () => void }) {
  const storageKey = `journal-products-${user.username}`;
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) setProducts(JSON.parse(saved));
    setLoaded(true);
  }, [storageKey]);

  useEffect(() => {
    if (loaded) localStorage.setItem(storageKey, JSON.stringify(products));
  }, [products, loaded, storageKey]);

  const resetForm = useCallback(() => {
    setName(""); setCategory(""); setQuantity(""); setPrice(""); setDescription("");
    setEditingId(null); setShowForm(false);
  }, []);

  const openNewForm = useCallback(() => { resetForm(); setShowForm(true); }, [resetForm]);

  const openEditForm = useCallback((product: Product) => {
    setName(product.name); setCategory(product.category);
    setQuantity(String(product.quantity)); setPrice(String(product.price));
    setDescription(product.description); setEditingId(product.id); setShowForm(true);
  }, []);

  const saveProduct = useCallback(() => {
    if (!name.trim()) return;
    const now = new Date().toISOString();
    if (editingId) {
      setProducts((prev) => prev.map((p) => p.id === editingId ? { ...p, name, category, quantity: Number(quantity) || 0, price: Number(price) || 0, description, updatedAt: now } : p));
    } else {
      setProducts((prev) => [{ id: crypto.randomUUID(), name, category, quantity: Number(quantity) || 0, price: Number(price) || 0, description, createdAt: now, updatedAt: now }, ...prev]);
    }
    resetForm();
  }, [name, category, quantity, price, description, editingId, resetForm]);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (d: string) => new Date(d).toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

  if (!loaded) return (
    <div className="journal-page flex items-center justify-center"><div className="text-white/50">Загрузка...</div></div>
  );

  return (
    <div className="journal-page">
      <header className="journal-header px-4 sm:px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#573b8a] flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></svg>
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">Журнал товаров</h1>
              <p className="text-xs text-white/40">Добро пожаловать, {user.username}</p>
            </div>
          </div>
          <button onClick={onLogout} className="btn-secondary text-xs">Выйти</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {products.length > 0 && (
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              <input type="text" placeholder="Поиск товаров..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="journal-input pl-10" />
            </div>
          )}
          <button onClick={openNewForm} className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            Добавить товар
          </button>
        </div>

        {showForm && (
          <div className="journal-card p-5 mb-6">
            <h2 className="text-lg font-bold mb-4">{editingId ? "Редактировать товар" : "Новый товар"}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Название *</label>
                <input className="journal-input" placeholder="Название товара" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Категория</label>
                <input className="journal-input" placeholder="напр. Электроника" value={category} onChange={(e) => setCategory(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Количество</label>
                <input className="journal-input" type="number" placeholder="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Цена</label>
                <input className="journal-input" type="number" step="0.01" placeholder="0.00" value={price} onChange={(e) => setPrice(e.target.value)} />
              </div>
            </div>
            <div className="mb-4">
              <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Описание</label>
              <textarea className="journal-input journal-textarea" placeholder="Описание товара..." value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </div>
            <div className="flex gap-3">
              <button onClick={saveProduct} disabled={!name.trim()} className="btn-primary">{editingId ? "Сохранить изменения" : "Добавить товар"}</button>
              <button onClick={resetForm} className="btn-secondary">Отмена</button>
            </div>
          </div>
        )}

        {products.length === 0 && !showForm && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#573b8a]/30 flex items-center justify-center mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-[#573b8a]"><rect x="2" y="3" width="20" height="18" rx="2" /><line x1="8" y1="7" x2="16" y2="7" /><line x1="8" y1="11" x2="16" y2="11" /><line x1="8" y1="15" x2="12" y2="15" /></svg>
            </div>
            <h2 className="text-lg font-semibold mb-1 text-white/80">Товаров пока нет</h2>
            <p className="text-white/40 text-sm mb-6 max-w-xs">Начните добавлять товары для учёта вашего инвентаря.</p>
            <button onClick={openNewForm} className="btn-primary">Добавить первый товар</button>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex gap-3 mb-2">
              <div className="journal-card px-4 py-3 flex-1 text-center">
                <p className="text-2xl font-bold">{products.length}</p>
                <p className="text-xs text-white/40">Товаров</p>
              </div>
              <div className="journal-card px-4 py-3 flex-1 text-center">
                <p className="text-2xl font-bold">{products.reduce((sum, p) => sum + p.quantity, 0)}</p>
                <p className="text-xs text-white/40">Всего шт.</p>
              </div>
              <div className="journal-card px-4 py-3 flex-1 text-center">
                <p className="text-2xl font-bold">{products.reduce((sum, p) => sum + p.price * p.quantity, 0).toFixed(2)}₽</p>
                <p className="text-xs text-white/40">Общая стоимость</p>
              </div>
            </div>

            {filtered.map((product) => (
              <div key={product.id} className="journal-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-base truncate">{product.name}</h3>
                      {product.category && <span className="text-xs bg-[#573b8a]/30 text-[#b8a0e0] px-2 py-0.5 rounded-full whitespace-nowrap">{product.category}</span>}
                    </div>
                    {product.description && <p className="text-sm text-white/50 line-clamp-2 mb-2">{product.description}</p>}
                    <div className="flex items-center gap-4 text-xs text-white/40">
                      <span>Кол-во: <strong className="text-white/70">{product.quantity}</strong></span>
                      <span>Цена: <strong className="text-white/70">{product.price.toFixed(2)}₽</strong></span>
                      <span>{formatDate(product.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => openEditForm(product)} className="btn-secondary text-xs">Изменить</button>
                    <button onClick={() => { if (confirm("Удалить этот товар?")) deleteProduct(product.id); }} className="btn-danger text-xs">Удалить</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {products.length > 0 && filtered.length === 0 && searchQuery && (
          <p className="text-center text-white/40 text-sm py-8">Ничего не найдено по запросу &laquo;{searchQuery}&raquo;</p>
        )}
      </main>
    </div>
  );
}

/* ========== MAIN APP ========== */
export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loaded, setLoaded] = useState(false);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    const saved = localStorage.getItem("journal-current-user");
    if (saved) setUser(JSON.parse(saved));
    setLoaded(true);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("journal-current-user");
    setUser(null);
  }, []);

  if (!loaded) return null;

  return (
    <>
      <StarField active={theme === "dark"} />
      <ThemeToggle theme={theme} onToggle={toggle} />
      {!user ? <AuthPage onLogin={setUser} /> : <ProductJournal user={user} onLogout={handleLogout} />}
    </>
  );
}
