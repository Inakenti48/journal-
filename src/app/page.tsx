"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ===================================================================
   TYPES
   =================================================================== */
interface User {
  username: string;
  password: string;
  role: "admin" | "client";
}

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  createdAt: string;
}

/* ===================================================================
   THEME HOOK
   =================================================================== */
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

/* ===================================================================
   PARTICLES BACKGROUND
   =================================================================== */
const PARTICLES_CONFIG = {
  particles: {
    number: { value: 355, density: { enable: true, value_area: 789.15 } },
    color: { value: "#ffffff" },
    shape: { type: "circle", stroke: { width: 0, color: "#000000" }, polygon: { nb_sides: 5 } },
    opacity: { value: 0.49, random: false, anim: { enable: true, speed: 0.25, opacity_min: 0, sync: false } },
    size: { value: 2, random: true, anim: { enable: true, speed: 0.333, size_min: 0, sync: false } },
    line_linked: { enable: false, distance: 150, color: "#ffffff", opacity: 0.4, width: 1 },
    move: { enable: true, speed: 0.1, direction: "none", random: true, straight: false, out_mode: "out", bounce: false, attract: { enable: false, rotateX: 600, rotateY: 1200 } },
  },
  interactivity: {
    detect_on: "canvas",
    events: { onhover: { enable: true, mode: "bubble" }, onclick: { enable: true, mode: "push" }, resize: true },
    modes: {
      grab: { distance: 400, line_linked: { opacity: 1 } },
      bubble: { distance: 83.9, size: 1, duration: 3, opacity: 1, speed: 3 },
      repulse: { distance: 200, duration: 0.4 },
      push: { particles_nb: 4 },
      remove: { particles_nb: 2 },
    },
  },
  retina_detect: true,
};

function ParticlesBackground({ active }: { active: boolean }) {
  const initialized = useRef(false);
  useEffect(() => {
    if (!active) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pJS = (window as any).pJSDom;
      if (pJS && pJS.length > 0) { pJS[0].pJS.fn.vendors.destroypJS(); (window as any).pJSDom = []; }
      const el = document.getElementById("particles-js");
      if (el) el.innerHTML = "";
      initialized.current = false;
      return;
    }
    if (initialized.current) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((window as any).particlesJS) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).particlesJS("particles-js", PARTICLES_CONFIG);
      initialized.current = true;
      return;
    }
    const script = document.createElement("script");
    script.src = "/particles.min.js";
    script.onload = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const fn = (window as any).particlesJS;
      if (fn) { fn("particles-js", PARTICLES_CONFIG); initialized.current = true; }
    };
    document.head.appendChild(script);
    return () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pJS = (window as any).pJSDom;
      if (pJS && pJS.length > 0) { pJS[0].pJS.fn.vendors.destroypJS(); (window as any).pJSDom = []; }
      const el = document.getElementById("particles-js");
      if (el) el.innerHTML = "";
      initialized.current = false;
    };
  }, [active]);

  return <div id="particles-js" style={{ position: "absolute", width: "100%", height: "100%", top: 0, left: 0, zIndex: 0, display: active ? "block" : "none" }} />;
}

/* ===================================================================
   LAMP TOGGLE (лампочка на проводе)
   =================================================================== */
function LampToggle({ theme, onToggle }: { theme: string; onToggle: () => void }) {
  const [isPulled, setIsPulled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isDark = theme === "dark";

  const handleClick = () => {
    if (isPulled) return;
    setIsPulled(true);
    setTimeout(() => onToggle(), 300);
    setTimeout(() => setIsPulled(false), 650);
  };

  return (
    <motion.button
      onClick={handleClick}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="fixed top-0 right-5 z-[100] flex flex-col items-center cursor-pointer bg-transparent border-none"
      style={{ width: 36, height: 90 }}
      aria-label="Переключить тему"
    >
      {/* Wire / провод */}
      <motion.div
        animate={{
          height: isPulled ? 44 : 32,
          rotate: isHovered && !isPulled ? [0, -3, 3, -2, 1, 0] : 0,
        }}
        transition={{
          height: { type: "spring", stiffness: 350, damping: 14 },
          rotate: { duration: 1.2, repeat: isHovered && !isPulled ? Infinity : 0, repeatType: "mirror" },
        }}
        className="w-[2.5px] rounded-full origin-top"
        style={{
          background: isDark
            ? "linear-gradient(180deg, rgba(255,255,255,0.3), rgba(255,255,255,0.6))"
            : "linear-gradient(180deg, rgba(0,0,0,0.2), rgba(0,0,0,0.5))",
        }}
      />

      {/* Lamp assembly */}
      <motion.div
        animate={{
          rotate: isPulled ? [0, -20, 16, -10, 5, 0] : isHovered ? [0, -4, 4, -3, 2, 0] : 0,
          y: isPulled ? 6 : 0,
        }}
        transition={{
          rotate: isPulled
            ? { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
            : { duration: 1.5, repeat: isHovered ? Infinity : 0, repeatType: "mirror", ease: "easeInOut" },
          y: { type: "spring", stiffness: 280, damping: 12 },
        }}
        className="relative flex flex-col items-center"
        style={{ transformOrigin: "top center" }}
      >
        {/* Socket / Патрон */}
        <div className="relative z-10" style={{
          width: 12, height: 10, borderRadius: "3px 3px 2px 2px",
          background: isDark ? "linear-gradient(180deg, #555, #333)" : "linear-gradient(180deg, #444, #222)",
          boxShadow: isDark ? "0 1px 4px rgba(0,0,0,0.4), 0 0 8px rgba(255,200,100,0.1)" : "0 1px 4px rgba(0,0,0,0.3)",
        }}>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2" style={{
            width: 14, height: 3, borderRadius: "1px",
            background: isDark ? "linear-gradient(180deg, #666, #444)" : "linear-gradient(180deg, #555, #333)",
          }} />
        </div>

        {/* Bulb / Лампочка */}
        <div className="relative -mt-[1px]" style={{
          width: 22, height: 24, borderRadius: "5px 5px 11px 11px",
          background: isDark
            ? "radial-gradient(circle at 50% 45%, rgba(255,240,200,0.95), rgba(255,220,140,0.8) 40%, rgba(255,200,100,0.5) 70%, rgba(255,180,60,0.2))"
            : "radial-gradient(circle at 40% 35%, rgba(255,255,255,0.5), rgba(220,220,220,0.3) 40%, rgba(200,200,200,0.15))",
          border: isDark ? "1px solid rgba(255,220,150,0.3)" : "1px solid rgba(0,0,0,0.08)",
          boxShadow: isDark
            ? "0 0 20px rgba(255,200,100,0.6), 0 0 40px rgba(255,180,60,0.3), inset 0 0 10px rgba(255,220,150,0.3)"
            : "0 2px 6px rgba(0,0,0,0.08), inset 0 1px 3px rgba(255,255,255,0.4)",
        }}>
          <svg viewBox="0 0 22 24" className="absolute inset-0 w-full h-full" style={{ opacity: isDark ? 0.7 : 0.15 }}>
            <line x1="9" y1="3" x2="8" y2="14" stroke={isDark ? "#ffcc66" : "#666"} strokeWidth="0.6" />
            <line x1="13" y1="3" x2="14" y2="14" stroke={isDark ? "#ffcc66" : "#666"} strokeWidth="0.6" />
            <path d="M8,14 Q11,18 14,14" fill="none" stroke={isDark ? "#ffcc66" : "#666"} strokeWidth="0.6" />
          </svg>
          <div className="absolute top-1 left-1 w-2 h-4 rounded-full" style={{
            background: "linear-gradient(180deg, rgba(255,255,255,0.4), transparent)",
            opacity: isDark ? 0.5 : 0.6,
          }} />
        </div>

        {/* Glow halo */}
        <AnimatePresence>
          {isDark && (
            <motion.div
              initial={{ opacity: 0, scale: 0.3 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.3 }}
              transition={{ duration: 0.5 }}
              className="absolute pointer-events-none"
              style={{
                top: 8, left: "50%", transform: "translateX(-50%)",
                width: 50, height: 50, borderRadius: "50%",
                background: "radial-gradient(circle, rgba(255,210,120,0.25), rgba(255,180,60,0.08) 50%, transparent 70%)",
                filter: "blur(4px)",
              }}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </motion.button>
  );
}

/* ===================================================================
   AUTH PAGE
   =================================================================== */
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
    if (!signupName.trim() || !signupPassword.trim()) { setSignupError("Заполните все поля"); return; }
    const users: User[] = JSON.parse(localStorage.getItem("journal-users") || "[]");
    if (users.find((u) => u.username === signupName)) { setSignupError("Это имя уже занято"); return; }
    const role = signupName === "Расул" ? "admin" as const : "client" as const;
    const newUser: User = { username: signupName, password: signupPassword, role };
    users.push(newUser);
    localStorage.setItem("journal-users", JSON.stringify(users));
    localStorage.setItem("journal-current-user", JSON.stringify(newUser));
    onLogin(newUser);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginName.trim() || !loginPassword.trim()) { setLoginError("Заполните все поля"); return; }
    const users: User[] = JSON.parse(localStorage.getItem("journal-users") || "[]");
    const found = users.find((u) => u.username === loginName && u.password === loginPassword);
    if (!found) { setLoginError("Неверное имя или пароль"); return; }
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

/* ===================================================================
   ADMIN PANEL — добавление / редактирование / удаление товаров
   =================================================================== */
function AdminPanel({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("shop-products");
    if (saved) setProducts(JSON.parse(saved));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem("shop-products", JSON.stringify(products));
  }, [products, loaded]);

  const resetForm = useCallback(() => {
    setName(""); setCategory(""); setPrice(""); setImage(""); setDescription("");
    setEditingId(null); setShowForm(false);
  }, []);

  const openNew = useCallback(() => { resetForm(); setShowForm(true); }, [resetForm]);

  const openEdit = useCallback((p: Product) => {
    setName(p.name); setCategory(p.category); setPrice(String(p.price));
    setImage(p.image); setDescription(p.description); setEditingId(p.id); setShowForm(true);
  }, []);

  const save = useCallback(() => {
    if (!name.trim()) return;
    const now = new Date().toISOString();
    if (editingId) {
      setProducts((prev) => prev.map((p) => p.id === editingId ? { ...p, name, category, price: Number(price) || 0, image, description } : p));
    } else {
      setProducts((prev) => [...prev, { id: crypto.randomUUID(), name, category, price: Number(price) || 0, image, description, createdAt: now }]);
    }
    resetForm();
  }, [name, category, price, image, description, editingId, resetForm]);

  const remove = useCallback((id: string) => { setProducts((prev) => prev.filter((p) => p.id !== id)); }, []);

  if (!loaded) return null;

  return (
    <div className="app-page">
      <header className="app-header px-4 sm:px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold leading-tight">Админ-панель</h1>
            <p className="text-xs text-white/40">Управление товарами &middot; {user.username}</p>
          </div>
          <button onClick={onLogout} className="btn-secondary text-xs">Выйти</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-base font-semibold text-white/70">Товары ({products.length})</h2>
          <button onClick={openNew} className="btn-primary flex items-center gap-2 text-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            Добавить
          </button>
        </div>

        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="app-card p-5 mb-6">
            <h3 className="text-lg font-bold mb-4">{editingId ? "Редактировать" : "Новый товар"}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Название *</label>
                <input className="app-input" placeholder="Название" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Категория</label>
                <input className="app-input" placeholder="напр. Мебель" value={category} onChange={(e) => setCategory(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Цена (₽)</label>
                <input className="app-input" type="number" placeholder="0" value={price} onChange={(e) => setPrice(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Картинка (URL)</label>
                <input className="app-input" placeholder="https://..." value={image} onChange={(e) => setImage(e.target.value)} />
              </div>
            </div>
            <div className="mb-4">
              <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Описание</label>
              <textarea className="app-input min-h-[80px] resize-y" placeholder="Описание товара..." value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </div>
            <div className="flex gap-3">
              <button onClick={save} disabled={!name.trim()} className="btn-primary">{editingId ? "Сохранить" : "Добавить"}</button>
              <button onClick={resetForm} className="btn-secondary">Отмена</button>
            </div>
          </motion.div>
        )}

        {products.length === 0 && !showForm && (
          <div className="flex flex-col items-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#573b8a]/30 flex items-center justify-center mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-[#573b8a]"><rect x="2" y="3" width="20" height="18" rx="2" /><line x1="8" y1="7" x2="16" y2="7" /><line x1="8" y1="11" x2="16" y2="11" /><line x1="8" y1="15" x2="12" y2="15" /></svg>
            </div>
            <h2 className="text-lg font-semibold mb-1 text-white/80">Товаров пока нет</h2>
            <p className="text-white/40 text-sm mb-6">Добавьте товары, клиенты увидят их в каталоге.</p>
            <button onClick={openNew} className="btn-primary">Добавить первый товар</button>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {products.map((p) => (
            <motion.div key={p.id} layout className="app-card p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-white/5">
                {p.image ? (
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl text-white/20">📦</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="font-semibold truncate">{p.name}</h4>
                  {p.category && <span className="text-xs bg-[#573b8a]/30 text-[#b8a0e0] px-2 py-0.5 rounded-full">{p.category}</span>}
                </div>
                <p className="text-sm text-white/40">{p.price.toLocaleString()}₽</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openEdit(p)} className="btn-secondary text-xs">Изменить</button>
                <button onClick={() => { if (confirm("Удалить?")) remove(p.id); }} className="btn-danger text-xs">Удалить</button>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}

/* ===================================================================
   CLIENT VIEW — плавная карусель товаров
   =================================================================== */
function ClientView({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const touchX = useRef(0);

  useEffect(() => {
    const saved = localStorage.getItem("shop-products");
    if (saved) setProducts(JSON.parse(saved));
    setLoaded(true);
  }, []);

  // Reload products periodically in case admin adds new ones
  useEffect(() => {
    const interval = setInterval(() => {
      const saved = localStorage.getItem("shop-products");
      if (saved) setProducts(JSON.parse(saved));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const total = products.length;
  const goTo = useCallback((idx: number) => {
    if (total === 0) return;
    setCurrent(((idx % total) + total) % total);
  }, [total]);

  const next = useCallback(() => goTo(current + 1), [goTo, current]);
  const prev = useCallback(() => goTo(current - 1), [goTo, current]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [next, prev]);

  if (!loaded) return null;

  const active = products[current];

  return (
    <div className="app-page">
      <header className="app-header px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold leading-tight">Каталог</h1>
            <p className="text-xs text-white/40">Добро пожаловать, {user.username}</p>
          </div>
          <button onClick={onLogout} className="btn-secondary text-xs">Выйти</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        {products.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <div className="text-5xl mb-4">🛒</div>
            <h2 className="text-lg font-semibold mb-1 text-white/80">Товаров пока нет</h2>
            <p className="text-white/40 text-sm">Администратор скоро добавит товары.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            {/* 3D Carousel */}
            <div
              className="relative w-full max-w-[900px] mx-auto"
              style={{ height: 400, perspective: "1000px" }}
              onTouchStart={(e) => { touchX.current = e.changedTouches[0].screenX; }}
              onTouchEnd={(e) => {
                const diff = touchX.current - e.changedTouches[0].screenX;
                if (Math.abs(diff) > 50) { diff > 0 ? next() : prev(); }
              }}
            >
              <div className="relative w-full h-full flex items-center justify-center" style={{ transformStyle: "preserve-3d" }}>
                {products.map((p, i) => {
                  const offset = ((i - current) % total + total) % total;
                  let x = 0, scale = 0.5, opacity = 0, zIdx = 0;

                  if (offset === 0) { x = 0; scale = 1.05; opacity = 1; zIdx = 10; }
                  else if (offset === 1) { x = 220; scale = 0.85; opacity = 0.7; zIdx = 5; }
                  else if (offset === total - 1) { x = -220; scale = 0.85; opacity = 0.7; zIdx = 5; }
                  else if (offset === 2) { x = 400; scale = 0.7; opacity = 0.4; zIdx = 1; }
                  else if (offset === total - 2) { x = -400; scale = 0.7; opacity = 0.4; zIdx = 1; }

                  return (
                    <motion.div
                      key={p.id}
                      animate={{ x, scale, opacity }}
                      transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
                      onClick={() => offset !== 0 && goTo(i)}
                      className="absolute product-card-carousel"
                      style={{
                        width: 260, height: 360,
                        zIndex: zIdx,
                        cursor: offset === 0 ? "default" : "pointer",
                        pointerEvents: opacity === 0 ? "none" : "auto",
                      }}
                    >
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover"
                          style={{ filter: offset !== 0 ? "grayscale(100%)" : "none", transition: "filter 0.7s" }}
                          draggable={false}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#573b8a]/20 to-[#573b8a]/5">
                          <div className="text-5xl mb-3">📦</div>
                          <p className="text-sm font-semibold text-white/60">{p.name}</p>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* Arrows */}
              {total > 1 && (
                <>
                  <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#573b8a]/50 text-white flex items-center justify-center hover:bg-[#573b8a]/80 transition-all backdrop-blur-sm">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6" /></svg>
                  </button>
                  <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#573b8a]/50 text-white flex items-center justify-center hover:bg-[#573b8a]/80 transition-all backdrop-blur-sm">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6" /></svg>
                  </button>
                </>
              )}
            </div>

            {/* Product info */}
            {active && (
              <div className="text-center mt-6 mb-4 px-4">
                <AnimatePresence mode="wait">
                  <motion.div key={current} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
                    <h3 className="text-2xl font-bold mb-1">{active.name}</h3>
                    <p className="text-white/40 text-sm uppercase tracking-widest">
                      {active.category}{active.category && " — "}{active.price.toLocaleString()} ₽
                    </p>
                    {active.description && <p className="text-white/50 text-sm mt-3 max-w-md mx-auto">{active.description}</p>}
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            {/* Dots */}
            {total > 1 && (
              <div className="flex justify-center gap-2 mt-2">
                {products.map((_, i) => (
                  <button key={i} onClick={() => goTo(i)} className="rounded-full transition-all duration-300" style={{
                    width: i === current ? 12 : 8,
                    height: i === current ? 12 : 8,
                    backgroundColor: i === current ? "#573b8a" : "rgba(87, 59, 138, 0.25)",
                    transform: i === current ? "scale(1.2)" : "scale(1)",
                  }} />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

/* ===================================================================
   MAIN APP
   =================================================================== */
export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loaded, setLoaded] = useState(false);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    // Seed admin account "Расул" / "5051"
    const users: User[] = JSON.parse(localStorage.getItem("journal-users") || "[]");
    if (!users.find((u) => u.username === "Расул")) {
      users.push({ username: "Расул", password: "5051", role: "admin" });
      localStorage.setItem("journal-users", JSON.stringify(users));
    }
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
      <ParticlesBackground active={theme === "dark"} />
      <LampToggle theme={theme} onToggle={toggle} />
      {!user ? (
        <AuthPage onLogin={setUser} />
      ) : user.role === "admin" ? (
        <AdminPanel user={user} onLogout={handleLogout} />
      ) : (
        <ClientView user={user} onLogout={handleLogout} />
      )}
    </>
  );
}
