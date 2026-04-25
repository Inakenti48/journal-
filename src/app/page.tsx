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

interface ColorVariant {
  color: string;
  colorName: string;
  photos: string[]; // base64 or URLs, up to 15
}

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  variants: ColorVariant[];
  createdAt: string;
}

const ALL_COLORS = [
  { name: "Красный", value: "#e74c3c" },
  { name: "Синий", value: "#3498db" },
  { name: "Зелёный", value: "#27ae60" },
  { name: "Фиолетовый", value: "#8e44ad" },
  { name: "Оранжевый", value: "#e67e22" },
  { name: "Розовый", value: "#e91e8a" },
  { name: "Бирюзовый", value: "#1abc9c" },
  { name: "Жёлтый", value: "#f1c40f" },
  { name: "Чёрный", value: "#1a1a2e" },
  { name: "Белый", value: "#ecf0f1" },
];

/* ===================================================================
   THEME HOOK
   =================================================================== */
function useTheme() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => { const s = localStorage.getItem("journal-theme") as "dark"|"light"|null; if (s) setTheme(s); }, []);
  useEffect(() => { document.documentElement.setAttribute("data-theme", theme); localStorage.setItem("journal-theme", theme); }, [theme]);
  const toggle = useCallback(() => setTheme(t => t === "dark" ? "light" : "dark"), []);
  return { theme, toggle };
}

/* ===================================================================
   PARTICLES
   =================================================================== */
const PCFG = { particles:{number:{value:355,density:{enable:true,value_area:789.15}},color:{value:"#ffffff"},shape:{type:"circle",stroke:{width:0,color:"#000000"},polygon:{nb_sides:5}},opacity:{value:0.49,random:false,anim:{enable:true,speed:0.25,opacity_min:0,sync:false}},size:{value:2,random:true,anim:{enable:true,speed:0.333,size_min:0,sync:false}},line_linked:{enable:false,distance:150,color:"#ffffff",opacity:0.4,width:1},move:{enable:true,speed:0.1,direction:"none",random:true,straight:false,out_mode:"out",bounce:false,attract:{enable:false,rotateX:600,rotateY:1200}}},interactivity:{detect_on:"canvas",events:{onhover:{enable:true,mode:"bubble"},onclick:{enable:true,mode:"push"},resize:true},modes:{grab:{distance:400,line_linked:{opacity:1}},bubble:{distance:83.9,size:1,duration:3,opacity:1,speed:3},repulse:{distance:200,duration:0.4},push:{particles_nb:4},remove:{particles_nb:2}}},retina_detect:true };

function ParticlesBg({ on }: { on: boolean }) {
  const init = useRef(false);
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    if (!on) { if (w.pJSDom?.length) { w.pJSDom[0].pJS.fn.vendors.destroypJS(); w.pJSDom=[]; } document.getElementById("particles-js")?.replaceChildren(); init.current=false; return; }
    if (init.current) return;
    const go = () => { if (w.particlesJS) { w.particlesJS("particles-js", PCFG); init.current=true; } };
    if (w.particlesJS) { go(); return; }
    const s = document.createElement("script"); s.src="/particles.min.js"; s.onload=go; document.head.appendChild(s);
    return () => { if (w.pJSDom?.length) { w.pJSDom[0].pJS.fn.vendors.destroypJS(); w.pJSDom=[]; } document.getElementById("particles-js")?.replaceChildren(); init.current=false; };
  }, [on]);
  return <div id="particles-js" style={{position:"absolute",width:"100%",height:"100%",top:0,left:0,zIndex:0,display:on?"block":"none"}} />;
}

/* ===================================================================
   LAMP TOGGLE
   =================================================================== */
function LampToggle({ theme, onToggle }: { theme: string; onToggle: () => void }) {
  const [isPulled, setIsPulled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isDark = theme === "dark";
  const click = () => { if (isPulled) return; setIsPulled(true); setTimeout(onToggle,300); setTimeout(()=>setIsPulled(false),650); };
  return (
    <motion.button onClick={click} onHoverStart={()=>setIsHovered(true)} onHoverEnd={()=>setIsHovered(false)}
      className="fixed top-0 right-5 z-[100] flex flex-col items-center cursor-pointer bg-transparent border-none" style={{width:36,height:130}} aria-label="Тема">
      <motion.div animate={{height:isPulled?80:64,rotate:isHovered&&!isPulled?[0,-3,3,-2,1,0]:0}}
        transition={{height:{type:"spring",stiffness:350,damping:14},rotate:{duration:1.2,repeat:isHovered&&!isPulled?Infinity:0,repeatType:"mirror"}}}
        className="w-[2.5px] rounded-full origin-top"
        style={{background:isDark?"linear-gradient(180deg,rgba(255,255,255,0.3),rgba(255,255,255,0.6))":"linear-gradient(180deg,rgba(0,0,0,0.2),rgba(0,0,0,0.5))"}} />
      <motion.div animate={{rotate:isPulled?[0,-20,16,-10,5,0]:isHovered?[0,-4,4,-3,2,0]:0,y:isPulled?6:0}}
        transition={{rotate:isPulled?{duration:0.7,ease:[0.22,1,0.36,1]}:{duration:1.5,repeat:isHovered?Infinity:0,repeatType:"mirror",ease:"easeInOut"},y:{type:"spring",stiffness:280,damping:12}}}
        className="relative flex flex-col items-center" style={{transformOrigin:"top center"}}>
        <div className="relative z-10" style={{width:12,height:10,borderRadius:"3px 3px 2px 2px",background:isDark?"linear-gradient(180deg,#555,#333)":"linear-gradient(180deg,#444,#222)",boxShadow:isDark?"0 1px 4px rgba(0,0,0,0.4)":"0 1px 4px rgba(0,0,0,0.3)"}}>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2" style={{width:14,height:3,borderRadius:1,background:isDark?"linear-gradient(180deg,#666,#444)":"linear-gradient(180deg,#555,#333)"}} />
        </div>
        <div className="relative -mt-[1px]" style={{width:22,height:24,borderRadius:"5px 5px 11px 11px",
          background:isDark?"radial-gradient(circle at 50% 45%,rgba(255,240,200,0.95),rgba(255,220,140,0.8) 40%,rgba(255,200,100,0.5) 70%,rgba(255,180,60,0.2))":"radial-gradient(circle at 40% 35%,rgba(255,255,255,0.5),rgba(220,220,220,0.3) 40%,rgba(200,200,200,0.15))",
          border:isDark?"1px solid rgba(255,220,150,0.3)":"1px solid rgba(0,0,0,0.08)",
          boxShadow:isDark?"0 0 20px rgba(255,200,100,0.6),0 0 40px rgba(255,180,60,0.3),inset 0 0 10px rgba(255,220,150,0.3)":"0 2px 6px rgba(0,0,0,0.08)"}}>
          <svg viewBox="0 0 22 24" className="absolute inset-0 w-full h-full" style={{opacity:isDark?0.7:0.15}}>
            <line x1="9" y1="3" x2="8" y2="14" stroke={isDark?"#ffcc66":"#666"} strokeWidth="0.6"/>
            <line x1="13" y1="3" x2="14" y2="14" stroke={isDark?"#ffcc66":"#666"} strokeWidth="0.6"/>
            <path d="M8,14 Q11,18 14,14" fill="none" stroke={isDark?"#ffcc66":"#666"} strokeWidth="0.6"/>
          </svg>
        </div>
        <AnimatePresence>{isDark&&(<motion.div initial={{opacity:0,scale:0.3}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:0.3}} transition={{duration:0.5}}
          className="absolute pointer-events-none" style={{top:8,left:"50%",transform:"translateX(-50%)",width:50,height:50,borderRadius:"50%",background:"radial-gradient(circle,rgba(255,210,120,0.25),rgba(255,180,60,0.08) 50%,transparent 70%)",filter:"blur(4px)"}} />)}</AnimatePresence>
      </motion.div>
    </motion.button>
  );
}

/* ===================================================================
   AUTH PAGE
   =================================================================== */
function AuthPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [sN, setSN] = useState(""); const [sP, setSP] = useState(""); const [sE, setSE] = useState("");
  const [lN, setLN] = useState(""); const [lP, setLP] = useState(""); const [lE, setLE] = useState("");

  const signup = (e: React.FormEvent) => {
    e.preventDefault(); setSE("");
    if (!sN.trim()||!sP.trim()) { setSE("Заполните все поля"); return; }
    const users: User[] = JSON.parse(localStorage.getItem("journal-users")||"[]");
    if (users.find(u=>u.username===sN)) { setSE("Это имя уже занято"); return; }
    const role = sN==="Расул"?"admin" as const:"client" as const;
    const nu: User = { username:sN, password:sP, role };
    users.push(nu); localStorage.setItem("journal-users",JSON.stringify(users));
    localStorage.setItem("journal-current-user",JSON.stringify(nu)); onLogin(nu);
  };

  const login = (e: React.FormEvent) => {
    e.preventDefault(); setLE("");
    if (!lN.trim()||!lP.trim()) { setLE("Заполните все поля"); return; }
    const users: User[] = JSON.parse(localStorage.getItem("journal-users")||"[]");
    const f = users.find(u=>u.username===lN&&u.password===lP);
    if (!f) { setLE("Неверное имя или пароль"); return; }
    // Force admin role for Расул
    if (f.username === "Расул") f.role = "admin";
    localStorage.setItem("journal-current-user",JSON.stringify(f)); onLogin(f);
  };

  return (
    <div className="auth-page">
      <div className="auth-main">
        <input type="checkbox" id="chk" aria-hidden="true" />
        <div className="signup"><form onSubmit={signup}>
          <label htmlFor="chk" className="form-label" aria-hidden="true">Регистрация</label>
          <input className="form-input" type="text" placeholder="Имя пользователя" value={sN} onChange={e=>setSN(e.target.value)} />
          <input className="form-input" type="password" placeholder="Пароль" value={sP} onChange={e=>setSP(e.target.value)} />
          <div className="auth-error">{sE}</div>
          <button type="submit" className="form-btn">Зарегистрироваться</button>
        </form></div>
        <div className="login"><form onSubmit={login}>
          <label htmlFor="chk" className="form-label" aria-hidden="true">Вход</label>
          <input className="form-input" type="text" placeholder="Имя пользователя" value={lN} onChange={e=>setLN(e.target.value)} />
          <input className="form-input" type="password" placeholder="Пароль" value={lP} onChange={e=>setLP(e.target.value)} />
          <div className="auth-error-login">{lE}</div>
          <button type="submit" className="form-btn">Войти</button>
        </form></div>
      </div>
    </div>
  );
}

/* ===================================================================
   ADMIN PANEL
   =================================================================== */
function AdminPanel({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [variants, setVariants] = useState<ColorVariant[]>([]);
  const [activeVariant, setActiveVariant] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { const s = localStorage.getItem("shop-products"); if (s) setProducts(JSON.parse(s)); setLoaded(true); }, []);
  useEffect(() => { if (loaded) localStorage.setItem("shop-products", JSON.stringify(products)); }, [products, loaded]);

  const resetForm = useCallback(() => {
    setName(""); setCategory(""); setPrice(""); setDescription("");
    setVariants([]); setActiveVariant(0); setEditingId(null); setShowForm(false); setPreview(false);
  }, []);

  const openNew = useCallback(() => { resetForm(); setShowForm(true); }, [resetForm]);

  const openEdit = useCallback((p: Product) => {
    setName(p.name); setCategory(p.category); setPrice(String(p.price)); setDescription(p.description);
    setVariants(p.variants || []); setActiveVariant(0); setEditingId(p.id); setShowForm(true); setPreview(false);
  }, []);

  const addColor = useCallback((c: typeof ALL_COLORS[0]) => {
    if (variants.find(v => v.color === c.value)) return;
    setVariants(prev => [...prev, { color: c.value, colorName: c.name, photos: [] }]);
    setActiveVariant(variants.length);
  }, [variants]);

  const removeColor = useCallback((idx: number) => {
    setVariants(prev => prev.filter((_, i) => i !== idx));
    setActiveVariant(0);
  }, []);

  const addPhotos = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setVariants(prev => prev.map((v, i) => {
          if (i !== activeVariant) return v;
          if (v.photos.length >= 15) return v;
          return { ...v, photos: [...v.photos, reader.result as string] };
        }));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  }, [activeVariant]);

  const removePhoto = useCallback((photoIdx: number) => {
    setVariants(prev => prev.map((v, i) => i !== activeVariant ? v : { ...v, photos: v.photos.filter((_, j) => j !== photoIdx) }));
  }, [activeVariant]);

  const save = useCallback(() => {
    if (!name.trim() || variants.length === 0) return;
    const now = new Date().toISOString();
    if (editingId) {
      setProducts(prev => prev.map(p => p.id === editingId ? { ...p, name, category, price: Number(price)||0, description, variants } : p));
    } else {
      setProducts(prev => [...prev, { id: crypto.randomUUID(), name, category, price: Number(price)||0, description, variants, createdAt: now }]);
    }
    resetForm();
  }, [name, category, price, description, variants, editingId, resetForm]);

  const remove = useCallback((id: string) => { setProducts(prev => prev.filter(p => p.id !== id)); }, []);

  if (!loaded) return null;

  const av = variants[activeVariant];

  return (
    <div className="app-page">
      <header className="app-header px-4 sm:px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">Админ-панель</h1>
            <p className="text-xs text-white/40">{user.username} &middot; Управление товарами</p>
          </div>
          <button onClick={onLogout} className="btn-secondary text-xs">Выйти</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-base font-semibold text-white/70">Товары ({products.length})</h2>
          <button onClick={openNew} className="btn-primary flex items-center gap-2 text-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Добавить
          </button>
        </div>

        {/* ---- FORM ---- */}
        {showForm && !preview && (
          <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="app-card p-5 mb-6">
            <h3 className="text-lg font-bold mb-4">{editingId ? "Редактировать" : "Новый товар"}</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Название *</label>
                <input className="app-input" placeholder="Название товара" value={name} onChange={e=>setName(e.target.value)} autoFocus />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Категория</label>
                <input className="app-input" placeholder="напр. Одежда" value={category} onChange={e=>setCategory(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Цена (₽)</label>
                <input className="app-input" type="number" placeholder="0" value={price} onChange={e=>setPrice(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">Описание</label>
                <input className="app-input" placeholder="Краткое описание" value={description} onChange={e=>setDescription(e.target.value)} />
              </div>
            </div>

            {/* Color selector */}
            <div className="mb-4">
              <label className="text-xs text-white/50 uppercase tracking-wider mb-2 block">Выберите цвета товара</label>
              <div className="flex flex-wrap gap-2">
                {ALL_COLORS.map(c => {
                  const added = variants.some(v => v.color === c.value);
                  return (
                    <button key={c.value} type="button" onClick={() => added ? undefined : addColor(c)}
                      className="w-9 h-9 rounded-full transition-all hover:scale-110 relative"
                      style={{
                        backgroundColor: c.value,
                        border: added ? "3px solid #fff" : "2px solid rgba(255,255,255,0.15)",
                        boxShadow: added ? `0 0 12px ${c.value}80` : "none",
                        opacity: added ? 1 : 0.6,
                      }} title={c.name}>
                      {added && <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold drop-shadow">✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Variant tabs */}
            {variants.length > 0 && (
              <div className="mb-4">
                <div className="flex gap-2 mb-3 flex-wrap">
                  {variants.map((v, i) => (
                    <button key={i} onClick={() => setActiveVariant(i)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: i === activeVariant ? `${v.color}30` : "rgba(255,255,255,0.05)",
                        border: i === activeVariant ? `2px solid ${v.color}` : "1px solid rgba(255,255,255,0.1)",
                      }}>
                      <div className="w-3 h-3 rounded-full" style={{backgroundColor: v.color}} />
                      {v.colorName} ({v.photos.length})
                      <span onClick={(e) => { e.stopPropagation(); removeColor(i); }} className="ml-1 text-white/40 hover:text-red-400 cursor-pointer">&times;</span>
                    </button>
                  ))}
                </div>

                {/* Photo upload for active variant */}
                {av && (
                  <div>
                    <label className="text-xs text-white/50 uppercase tracking-wider mb-2 block">
                      Фото для «{av.colorName}» ({av.photos.length}/15)
                    </label>
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mb-2">
                      {av.photos.map((ph, j) => (
                        <div key={j} className="relative aspect-square rounded-lg overflow-hidden group">
                          <img src={ph} alt="" className="w-full h-full object-cover" />
                          <button onClick={() => removePhoto(j)}
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">&times;</button>
                        </div>
                      ))}
                      {av.photos.length < 15 && (
                        <button onClick={() => fileRef.current?.click()}
                          className="aspect-square rounded-lg border-2 border-dashed border-white/15 hover:border-[#573b8a]/50 flex flex-col items-center justify-center text-white/30 transition-colors">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                          <span className="text-[10px] mt-0.5">Фото</span>
                        </button>
                      )}
                    </div>
                    <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={addPhotos} />
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setPreview(true)} disabled={!name.trim()||variants.length===0} className="btn-primary">Предпросмотр</button>
              <button onClick={resetForm} className="btn-secondary">Отмена</button>
            </div>
          </motion.div>
        )}

        {/* ---- PREVIEW ---- */}
        {showForm && preview && (
          <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} className="mb-6">
            <h3 className="text-lg font-bold mb-4 text-center">Предпросмотр карточки</h3>
            <ProductCardPreview name={name} price={Number(price)||0} category={category} description={description} variants={variants} />
            <div className="flex gap-3 justify-center mt-6">
              <button onClick={save} className="btn-primary">{editingId ? "Сохранить" : "Опубликовать"}</button>
              <button onClick={() => setPreview(false)} className="btn-secondary">Назад к редактированию</button>
              <button onClick={resetForm} className="btn-danger">Отмена</button>
            </div>
          </motion.div>
        )}

        {/* ---- EMPTY ---- */}
        {products.length === 0 && !showForm && (
          <div className="flex flex-col items-center py-20 text-center">
            <div className="text-5xl mb-4">📦</div>
            <h2 className="text-lg font-semibold mb-1 text-white/80">Товаров пока нет</h2>
            <p className="text-white/40 text-sm mb-6">Добавьте товары с цветами и фото.</p>
            <button onClick={openNew} className="btn-primary">Добавить первый товар</button>
          </div>
        )}

        {/* ---- PRODUCT LIST ---- */}
        <div className="flex flex-col gap-3">
          {products.map(p => (
            <motion.div key={p.id} layout className="app-card p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-white/5">
                {p.variants[0]?.photos[0] ? (
                  <img src={p.variants[0].photos[0]} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center" style={{background: p.variants[0]?.color ? `${p.variants[0].color}30` : "rgba(255,255,255,0.05)"}}>
                    <span className="text-2xl">📦</span>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold truncate">{p.name}</h4>
                <div className="flex items-center gap-1.5 mt-1">
                  {p.variants.map((v, i) => <div key={i} className="w-3 h-3 rounded-full border border-white/20" style={{backgroundColor: v.color}} />)}
                  <span className="text-xs text-white/40 ml-1">{p.price.toLocaleString()}₽</span>
                </div>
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
   PRODUCT CARD PREVIEW (shared between admin preview & client)
   =================================================================== */
function ProductCardPreview({ name, price, category, description, variants }: { name: string; price: number; category: string; description: string; variants: ColorVariant[] }) {
  const [vIdx, setVIdx] = useState(0);
  const [pIdx, setPIdx] = useState(0);
  const v = variants[vIdx];
  const photo = v?.photos[pIdx];

  const changeVariant = (i: number) => { setVIdx(i); setPIdx(0); };

  return (
    <div className="flex flex-col items-center">
      {/* Card */}
      <div className="product-card-carousel relative" style={{ width: 280, height: 380 }}>
        <AnimatePresence mode="wait">
          <motion.div key={`${vIdx}-${pIdx}`} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:0.3}} className="w-full h-full">
            {photo ? (
              <img src={photo} alt={name} className="w-full h-full object-cover" draggable={false} />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center" style={{background: `linear-gradient(135deg, ${v?.color||"#573b8a"}40, ${v?.color||"#573b8a"}15)`}}>
                <span className="text-5xl mb-2">📦</span>
                <p className="text-sm text-white/50">{name}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Photo dots inside card */}
        {v && v.photos.length > 1 && (
          <div className="absolute bottom-14 left-0 right-0 flex justify-center gap-1.5">
            {v.photos.map((_, i) => (
              <button key={i} onClick={() => setPIdx(i)} className="rounded-full transition-all" style={{
                width: i === pIdx ? 10 : 6, height: i === pIdx ? 10 : 6,
                backgroundColor: i === pIdx ? "#fff" : "rgba(255,255,255,0.4)",
              }} />
            ))}
          </div>
        )}

        {/* Bottom overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4" style={{background:"linear-gradient(transparent, rgba(0,0,0,0.7))"}}>
          <p className="text-white font-bold text-base">{name}</p>
          <div className="flex items-center justify-between mt-0.5">
            <span className="text-white/70 text-sm">{category}{category && " · "}{price.toLocaleString()} ₽</span>
          </div>
        </div>
      </div>

      {/* Color circles below card */}
      {variants.length > 1 && (
        <div className="flex gap-3 mt-4">
          {variants.map((vt, i) => (
            <button key={i} onClick={() => changeVariant(i)}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === vIdx ? 28 : 22, height: i === vIdx ? 28 : 22,
                backgroundColor: vt.color,
                border: i === vIdx ? "3px solid #fff" : "2px solid rgba(255,255,255,0.2)",
                boxShadow: i === vIdx ? `0 0 14px ${vt.color}80` : "none",
              }} title={vt.colorName} />
          ))}
        </div>
      )}

      {description && <p className="text-white/50 text-sm mt-3 max-w-xs text-center">{description}</p>}
    </div>
  );
}

/* ===================================================================
   CLIENT VIEW
   =================================================================== */
function ClientView({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const touchX = useRef(0);

  useEffect(() => { const s = localStorage.getItem("shop-products"); if (s) setProducts(JSON.parse(s)); setLoaded(true); }, []);
  useEffect(() => { const iv = setInterval(() => { const s = localStorage.getItem("shop-products"); if (s) setProducts(JSON.parse(s)); }, 2000); return () => clearInterval(iv); }, []);

  const total = products.length;
  const goTo = useCallback((i: number) => { if (!total) return; setCurrent(((i%total)+total)%total); }, [total]);
  const next = useCallback(() => goTo(current+1), [goTo, current]);
  const prev = useCallback(() => goTo(current-1), [goTo, current]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key==="ArrowLeft") prev(); if (e.key==="ArrowRight") next(); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [next, prev]);

  if (!loaded) return null;
  const active = products[current];

  return (
    <div className="app-page">
      <header className="app-header px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">Каталог</h1>
            <p className="text-xs text-white/40">Добро пожаловать, {user.username}</p>
          </div>
          <button onClick={onLogout} className="btn-secondary text-xs">Выйти</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {!total ? (
          <div className="flex flex-col items-center py-20 text-center">
            <div className="text-5xl mb-4">🛒</div>
            <h2 className="text-lg font-semibold mb-1 text-white/80">Товаров пока нет</h2>
            <p className="text-white/40 text-sm">Администратор скоро добавит товары.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            {/* Carousel area */}
            <div className="relative w-full max-w-[900px]" style={{height:440,perspective:"1000px"}}
              onTouchStart={e => { touchX.current = e.changedTouches[0].screenX; }}
              onTouchEnd={e => { const d = touchX.current - e.changedTouches[0].screenX; if (Math.abs(d)>50) d>0?next():prev(); }}>
              <div className="relative w-full h-full flex items-center justify-center" style={{transformStyle:"preserve-3d"}}>
                {products.map((p, i) => {
                  const off = ((i-current)%total+total)%total;
                  let x=0, s=0.5, op=0, z=0;
                  if (off===0) { x=0; s=1.05; op=1; z=10; }
                  else if (off===1) { x=230; s=0.82; op=0.6; z=5; }
                  else if (off===total-1) { x=-230; s=0.82; op=0.6; z=5; }
                  else if (off===2) { x=400; s=0.65; op=0.3; z=1; }
                  else if (off===total-2) { x=-400; s=0.65; op=0.3; z=1; }

                  return (
                    <motion.div key={p.id} animate={{x,scale:s,opacity:op}} transition={{duration:0.7,ease:[0.25,0.46,0.45,0.94]}}
                      onClick={() => off!==0&&goTo(i)}
                      className="absolute product-card-carousel"
                      style={{width:280,height:380,zIndex:z,cursor:off===0?"default":"pointer",pointerEvents:op===0?"none":"auto"}}>
                      {off === 0 ? (
                        <ActiveProductCard product={p} />
                      ) : (
                        <>
                          {p.variants[0]?.photos[0] ? (
                            <img src={p.variants[0].photos[0]} alt={p.name} className="w-full h-full object-cover" style={{filter:"brightness(0.4)"}} draggable={false} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center" style={{background:`linear-gradient(135deg,${p.variants[0]?.color||"#573b8a"}30,${p.variants[0]?.color||"#573b8a"}10)`}}>
                              <span className="text-4xl">📦</span>
                            </div>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 p-3" style={{background:"linear-gradient(transparent, rgba(0,0,0,0.6))"}}>
                            <p className="text-white/80 font-semibold text-sm">{p.name}</p>
                          </div>
                        </>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {total > 1 && (
                <>
                  <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#573b8a]/50 text-white flex items-center justify-center hover:bg-[#573b8a]/80 transition-all backdrop-blur-sm">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
                  </button>
                  <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#573b8a]/50 text-white flex items-center justify-center hover:bg-[#573b8a]/80 transition-all backdrop-blur-sm">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </button>
                </>
              )}
            </div>

            {/* Info below */}
            {active && (
              <AnimatePresence mode="wait">
                <motion.div key={current} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}} transition={{duration:0.3}} className="text-center mt-4">
                  <h3 className="text-xl font-bold">{active.name}</h3>
                  <p className="text-white/40 text-sm">{active.category}{active.category&&" · "}{active.price.toLocaleString()} ₽</p>
                  {active.description && <p className="text-white/50 text-sm mt-2 max-w-md mx-auto">{active.description}</p>}
                </motion.div>
              </AnimatePresence>
            )}

            {/* Product dots */}
            {total > 1 && (
              <div className="flex gap-2 mt-4">
                {products.map((_, i) => (
                  <button key={i} onClick={() => goTo(i)} className="rounded-full transition-all" style={{
                    width: i===current?12:8, height: i===current?12:8,
                    backgroundColor: i===current?"#573b8a":"rgba(87,59,138,0.25)",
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

/* Active product card with color/photo switcher */
function ActiveProductCard({ product: p }: { product: Product }) {
  const [vIdx, setVIdx] = useState(0);
  const [pIdx, setPIdx] = useState(0);
  const v = p.variants[vIdx];
  const photo = v?.photos[pIdx];

  return (
    <div className="w-full h-full relative">
      <AnimatePresence mode="wait">
        <motion.div key={`${vIdx}-${pIdx}`} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:0.25}} className="w-full h-full">
          {photo ? (
            <img src={photo} alt={p.name} className="w-full h-full object-cover" draggable={false} />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{background:`linear-gradient(135deg,${v?.color||"#573b8a"}40,${v?.color||"#573b8a"}15)`}}>
              <span className="text-5xl">📦</span>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Photo dots */}
      {v && v.photos.length > 1 && (
        <div className="absolute top-3 left-0 right-0 flex justify-center gap-1.5 z-10">
          {v.photos.map((_, i) => (
            <button key={i} onClick={(e) => { e.stopPropagation(); setPIdx(i); }} className="rounded-full transition-all" style={{
              width: i===pIdx?10:6, height: i===pIdx?10:6,
              backgroundColor: i===pIdx?"#fff":"rgba(255,255,255,0.4)",
            }} />
          ))}
        </div>
      )}

      {/* Bottom overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-4 z-10" style={{background:"linear-gradient(transparent, rgba(0,0,0,0.75))"}}>
        <p className="text-white font-bold text-base">{p.name}</p>
        <p className="text-white/60 text-sm">{p.price.toLocaleString()} ₽</p>

        {/* Color circles */}
        {p.variants.length > 1 && (
          <div className="flex gap-2 mt-2">
            {p.variants.map((vt, i) => (
              <button key={i} onClick={(e) => { e.stopPropagation(); setVIdx(i); setPIdx(0); }}
                className="rounded-full transition-all"
                style={{
                  width: i===vIdx?24:18, height: i===vIdx?24:18,
                  backgroundColor: vt.color,
                  border: i===vIdx?"2px solid #fff":"1.5px solid rgba(255,255,255,0.3)",
                  boxShadow: i===vIdx?`0 0 8px ${vt.color}80`:"none",
                }} title={vt.colorName} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ===================================================================
   MAIN
   =================================================================== */
export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loaded, setLoaded] = useState(false);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    const users: User[] = JSON.parse(localStorage.getItem("journal-users")||"[]");
    // Ensure admin exists
    const adm = users.find(u => u.username === "Расул");
    if (!adm) { users.push({username:"Расул",password:"5051",role:"admin"}); }
    else { adm.role = "admin"; adm.password = "5051"; }
    localStorage.setItem("journal-users", JSON.stringify(users));

    const saved = localStorage.getItem("journal-current-user");
    if (saved) {
      const u = JSON.parse(saved) as User;
      if (u.username === "Расул") u.role = "admin";
      setUser(u);
    }
    setLoaded(true);
  }, []);

  const logout = useCallback(() => { localStorage.removeItem("journal-current-user"); setUser(null); }, []);

  if (!loaded) return null;

  return (
    <>
      <ParticlesBg on={theme==="dark"} />
      <LampToggle theme={theme} onToggle={toggle} />
      {!user ? <AuthPage onLogin={setUser} /> : user.role==="admin" ? <AdminPanel user={user} onLogout={logout} /> : <ClientView user={user} onLogout={logout} />}
    </>
  );
}
