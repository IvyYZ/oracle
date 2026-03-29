import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  PenTool, 
  Scan, 
  Puzzle, 
  Gamepad2, 
  ChevronRight, 
  Send, 
  Upload, 
  RefreshCw,
  History,
  Info,
  Award,
  BookOpen,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { chatWithGemini, analyzeOracleBone } from './services/geminiService';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';

// --- Types ---
type Section = 'home' | 'chat' | 'completion' | 'recognition' | 'rejoining' | 'game';

// --- Components ---

const Navbar = ({ activeSection, setActiveSection }: { activeSection: Section, setActiveSection: (s: Section) => void }) => {
  const navItems = [
    { id: 'chat', label: '知识问答', icon: MessageSquare },
    { id: 'completion', label: '残字补全', icon: PenTool },
    { id: 'recognition', label: '拓片识别', icon: Scan },
    { id: 'rejoining', label: '碎片缀合', icon: Puzzle },
    { id: 'game', label: '趣味游戏', icon: Gamepad2 },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-parchment/80 backdrop-blur-lg border-b border-bronze/10 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => setActiveSection('home')}
        >
          <div className="w-10 h-10 bg-ink rounded-lg flex items-center justify-center text-parchment font-serif text-xl font-bold group-hover:bg-bronze transition-colors">
            契
          </div>
          <span className="text-xl font-serif font-bold tracking-widest text-ink">契文智联</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id as Section)}
              className={cn(
                "flex items-center gap-2 text-sm font-medium transition-colors hover:text-bronze",
                activeSection === item.id ? "text-bronze" : "text-ink/60"
              )}
            >
              <item.icon size={16} />
              {item.label}
            </button>
          ))}
        </div>

        <button className="bg-ink text-parchment px-5 py-2 rounded-full text-sm font-medium hover:bg-bronze transition-colors">
          开始探索
        </button>
      </div>
    </nav>
  );
};

const Hero = ({ onStart }: { onStart: (s: Section) => void }) => {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-bronze/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-ink/5 rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/paper-fibers.png")' }} />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-bronze/10 text-bronze text-xs font-bold tracking-widest uppercase mb-6">
            AI 赋能 · 文化传承
          </span>
          <h1 className="text-6xl md:text-8xl font-serif font-bold text-ink mb-8 leading-tight">
            契文智联 <br />
            <span className="text-bronze italic">重现三千年前的智慧</span>
          </h1>
          <p className="text-lg md:text-xl text-ink/60 max-w-2xl mx-auto mb-12 leading-relaxed">
            融合前沿人工智能技术与深厚甲骨学底蕴，为您提供全方位的甲骨文数字化研究与学习体验。
          </p>
          
          <div className="flex flex-wrap items-center justify-center gap-6">
            <button 
              onClick={() => onStart('chat')}
              className="group bg-ink text-parchment px-8 py-4 rounded-full text-lg font-medium hover:bg-bronze transition-all flex items-center gap-3 shadow-xl shadow-ink/10"
            >
              立即体验
              <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
            </button>
            <button className="px-8 py-4 rounded-full text-lg font-medium border border-ink/10 hover:bg-ink/5 transition-all">
              了解更多
            </button>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="mt-20 relative"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-parchment via-transparent to-transparent z-10" />
          <img 
            src="https://picsum.photos/seed/oracle/1200/600" 
            alt="Oracle Bone Display" 
            className="rounded-3xl shadow-2xl grayscale opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
             <div className="w-24 h-24 border-2 border-bronze rounded-full flex items-center justify-center animate-pulse">
                <Sparkles className="text-bronze" size={40} />
             </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// --- Feature Sections ---

const ChatSection = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([
    { role: 'ai', content: '您好！我是契文智联智能助手。关于甲骨文的历史、字义或商代文化，您想了解什么？' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const response = await chatWithGemini(userMsg);
      setMessages(prev => [...prev, { role: 'ai', content: response || '抱歉，我暂时无法回答这个问题。' }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: '连接助手时出错，请稍后再试。' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[70vh] flex flex-col glass-card overflow-hidden">
      <div className="p-4 border-b border-bronze/10 flex items-center justify-between bg-white/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-bronze rounded-full flex items-center justify-center text-white">
            <MessageSquare size={20} />
          </div>
          <div>
            <h3 className="font-bold text-ink">甲骨知识问答</h3>
            <p className="text-xs text-ink/40">基于 Gemini Pro 的专业学术助手</p>
          </div>
        </div>
        <button className="text-ink/40 hover:text-bronze transition-colors">
          <History size={20} />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-parchment/30">
        {messages.map((msg, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={i}
            className={cn(
              "flex",
              msg.role === 'user' ? "justify-end" : "justify-start"
            )}
          >
            <div className={cn(
              "max-w-[80%] p-4 rounded-2xl shadow-sm",
              msg.role === 'user' 
                ? "bg-ink text-parchment rounded-tr-none" 
                : "bg-white text-ink border border-bronze/10 rounded-tl-none"
            )}>
              <div className="prose prose-sm max-w-none prose-headings:text-ink prose-p:leading-relaxed">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-2xl border border-bronze/10 flex gap-2">
              <div className="w-2 h-2 bg-bronze rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-bronze rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 bg-bronze rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-bronze/10">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="输入您想了解的甲骨文知识..."
            className="w-full pl-6 pr-14 py-4 bg-parchment/50 border border-bronze/20 rounded-full focus:outline-none focus:ring-2 focus:ring-bronze/30 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-ink text-parchment rounded-full flex items-center justify-center hover:bg-bronze transition-colors disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

const CompletionSection = () => {
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#a67c52';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        // Draw a placeholder fragment
        ctx.beginPath();
        ctx.moveTo(100, 100);
        ctx.lineTo(150, 200);
        ctx.stroke();
      }
    }
  }, []);

  const startDrawing = (e: React.MouseEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      ctx?.beginPath();
      ctx?.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    }
  };

  const draw = (e: React.MouseEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      ctx?.lineTo(e.clientX - rect.left, e.clientY - rect.top);
      ctx?.stroke();
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      setResult(null);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    // Simulate AI completion
    setTimeout(() => {
      setResult("根据您的笔画，这可能是一个'日'字或'月'字的残余。在甲骨文中，'日'字通常写作一个圆圈中间加一点，代表太阳。");
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
      <div className="glass-card p-8 flex flex-col">
        <h3 className="text-2xl font-serif font-bold mb-4">残字补全画布</h3>
        <p className="text-ink/60 mb-6">请在下方画布上临摹或补全您发现的甲骨残字笔画。</p>
        
        <div className="flex-1 bg-parchment/50 border-2 border-dashed border-bronze/20 rounded-xl relative overflow-hidden cursor-crosshair">
          <canvas
            ref={canvasRef}
            width={400}
            height={400}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={() => setIsDrawing(false)}
            onMouseLeave={() => setIsDrawing(false)}
            className="w-full h-full"
          />
        </div>

        <div className="mt-6 flex gap-4">
          <button 
            onClick={clear}
            className="flex-1 py-3 rounded-lg border border-ink/10 hover:bg-ink/5 transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw size={18} /> 清空
          </button>
          <button 
            onClick={handleComplete}
            disabled={loading}
            className="flex-2 py-3 rounded-lg bg-ink text-parchment hover:bg-bronze transition-all flex items-center justify-center gap-2"
          >
            {loading ? <RefreshCw className="animate-spin" size={18} /> : <Sparkles size={18} />} 
            智能补全
          </button>
        </div>
      </div>

      <div className="glass-card p-8 bg-white/40">
        <h3 className="text-2xl font-serif font-bold mb-4">分析结果</h3>
        {result ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="p-6 bg-bronze/5 rounded-xl border border-bronze/10 mb-6">
              <p className="text-ink/80 leading-relaxed">{result}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white rounded-lg border border-bronze/10 text-center">
                <span className="block text-xs text-ink/40 mb-1">置信度</span>
                <span className="text-xl font-bold text-bronze">87%</span>
              </div>
              <div className="p-4 bg-white rounded-lg border border-bronze/10 text-center">
                <span className="block text-xs text-ink/40 mb-1">对应现代字</span>
                <span className="text-xl font-bold text-ink">日 / 月</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-ink/30 text-center">
            <PenTool size={48} className="mb-4 opacity-20" />
            <p>在左侧画布绘制后点击“智能补全”<br />获取 AI 分析结果</p>
          </div>
        )}
      </div>
    </div>
  );
};

const RecognitionSection = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setAnalysis(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyze = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const res = await analyzeOracleBone(image, "请识别这张甲骨拓片中的文字，并解释其含义。");
      setAnalysis(res);
    } catch (err) {
      setAnalysis("识别失败，请确保图片清晰。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="glass-card p-12 text-center border-2 border-dashed border-bronze/30">
        {!image ? (
          <label className="cursor-pointer group">
            <div className="w-20 h-20 bg-bronze/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-bronze/20 transition-colors">
              <Upload className="text-bronze" size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">上传甲骨拓片</h3>
            <p className="text-ink/40 mb-6">支持 JPG, PNG 格式，建议图片清晰且光线均匀</p>
            <input type="file" className="hidden" onChange={handleUpload} accept="image/*" />
            <span className="px-6 py-2 bg-ink text-parchment rounded-full text-sm font-medium">选择文件</span>
          </label>
        ) : (
          <div className="space-y-6">
            <div className="relative max-w-md mx-auto rounded-xl overflow-hidden shadow-xl">
              <img src={image} alt="Uploaded" className="w-full h-auto" />
              <button 
                onClick={() => setImage(null)}
                className="absolute top-2 right-2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black"
              >
                ×
              </button>
            </div>
            <button 
              onClick={analyze}
              disabled={loading}
              className="px-8 py-3 bg-ink text-parchment rounded-full hover:bg-bronze transition-all flex items-center gap-2 mx-auto"
            >
              {loading ? <RefreshCw className="animate-spin" size={20} /> : <Scan size={20} />}
              开始识别
            </button>
          </div>
        )}
      </div>

      {analysis && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 bg-white"
        >
          <div className="flex items-center gap-2 mb-6 text-bronze">
            <Award size={24} />
            <h3 className="text-xl font-bold text-ink">识别报告</h3>
          </div>
          <div className="prose prose-ink max-w-none">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        </motion.div>
      )}
    </div>
  );
};

const RejoiningSection = () => {
  const [fragments, setFragments] = useState([
    { id: 1, x: 50, y: 50, rotation: 15, img: 'https://picsum.photos/seed/f1/150/150' },
    { id: 2, x: 250, y: 100, rotation: -10, img: 'https://picsum.photos/seed/f2/150/150' },
    { id: 3, x: 150, y: 250, rotation: 5, img: 'https://picsum.photos/seed/f3/150/150' },
  ]);

  const [activeId, setActiveId] = useState<number | null>(null);

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-bold">甲骨碎片缀合</h2>
          <p className="text-ink/60">拖动并旋转碎片，尝试还原完整的甲骨原貌。</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-bronze/20 rounded-lg text-sm flex items-center gap-2">
            <RefreshCw size={16} /> 重置
          </button>
          <button className="px-4 py-2 bg-ink text-parchment rounded-lg text-sm flex items-center gap-2">
            <Sparkles size={16} /> 自动缀合
          </button>
        </div>
      </div>

      <div className="h-[600px] bg-ink/5 rounded-3xl border-2 border-dashed border-ink/10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        {fragments.map((f) => (
          <motion.div
            key={f.id}
            drag
            dragMomentum={false}
            initial={{ x: f.x, y: f.y, rotate: f.rotation }}
            whileDrag={{ scale: 1.05, zIndex: 50 }}
            className="absolute cursor-grab active:cursor-grabbing"
            onDragStart={() => setActiveId(f.id)}
          >
            <div className={cn(
              "p-2 bg-white shadow-lg rounded-lg border-2 transition-colors",
              activeId === f.id ? "border-bronze" : "border-transparent"
            )}>
              <img src={f.img} alt="Fragment" className="w-32 h-32 object-cover rounded pointer-events-none grayscale" />
              <div className="mt-2 text-[10px] text-center text-ink/40 font-mono">FRAG_{f.id.toString().padStart(3, '0')}</div>
            </div>
          </motion.div>
        ))}

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 bg-white/80 backdrop-blur shadow-xl rounded-full border border-bronze/20 flex items-center gap-6">
           <div className="flex items-center gap-2 text-xs font-medium">
              <div className="w-3 h-3 bg-bronze rounded-full" /> 匹配度: 64%
           </div>
           <div className="w-px h-4 bg-ink/10" />
           <div className="flex items-center gap-2 text-xs font-medium text-ink/40">
              <Info size={14} /> 提示: 碎片 001 与 002 可能存在边缘重合
           </div>
        </div>
      </div>
    </div>
  );
};

const GameSection = () => {
  const [gameState, setGameState] = useState<'start' | 'playing' | 'end'>('start');
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const questions = [
    { q: "甲骨文主要刻在什么材料上？", a: ["石头", "龟甲与兽骨", "青铜器", "竹简"], correct: 1 },
    { q: "甲骨文最早是在哪里被发现的？", a: ["西安", "洛阳", "安阳小屯村", "咸阳"], correct: 2 },
    { q: "谁被誉为'甲骨文之父'？", a: ["王懿荣", "郭沫若", "罗振玉", "王国维"], correct: 0 },
  ];

  const handleAnswer = (idx: number) => {
    if (idx === questions[currentQuestion].correct) {
      setScore(s => s + 10);
    }
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(q => q + 1);
    } else {
      setGameState('end');
    }
  };

  return (
    <div className="max-w-2xl mx-auto glass-card p-12 text-center">
      <AnimatePresence mode="wait">
        {gameState === 'start' && (
          <motion.div key="start" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="w-24 h-24 bg-bronze/10 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <Gamepad2 className="text-bronze" size={48} />
            </div>
            <h2 className="text-3xl font-serif font-bold mb-4">甲骨知识大挑战</h2>
            <p className="text-ink/60 mb-8">通过趣味问答，测试您对甲骨文文化的了解程度。</p>
            <button 
              onClick={() => setGameState('playing')}
              className="px-12 py-4 bg-ink text-parchment rounded-full text-lg font-bold hover:bg-bronze transition-all shadow-lg"
            >
              开始游戏
            </button>
          </motion.div>
        )}

        {gameState === 'playing' && (
          <motion.div key="playing" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="mb-8 flex justify-between items-center">
              <span className="text-sm font-bold text-bronze uppercase tracking-widest">问题 {currentQuestion + 1} / {questions.length}</span>
              <span className="text-sm font-bold text-ink">得分: {score}</span>
            </div>
            <h3 className="text-2xl font-serif font-bold mb-8">{questions[currentQuestion].q}</h3>
            <div className="grid gap-4">
              {questions[currentQuestion].a.map((ans, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  className="w-full p-4 rounded-xl border border-bronze/20 hover:bg-bronze hover:text-white transition-all text-left font-medium"
                >
                  {ans}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {gameState === 'end' && (
          <motion.div key="end" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="w-24 h-24 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-8">
              <Award className="text-yellow-600" size={48} />
            </div>
            <h2 className="text-3xl font-serif font-bold mb-2">挑战完成！</h2>
            <p className="text-ink/60 mb-8">您的最终得分是</p>
            <div className="text-6xl font-serif font-bold text-bronze mb-12">{score}</div>
            <button 
              onClick={() => { setGameState('start'); setScore(0); setCurrentQuestion(0); }}
              className="px-12 py-4 bg-ink text-parchment rounded-full text-lg font-bold hover:bg-bronze transition-all"
            >
              再玩一次
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeSection, setActiveSection] = useState<Section>('home');

  return (
    <div className="min-h-screen bg-parchment selection:bg-bronze/30 selection:text-ink">
      <Navbar activeSection={activeSection} setActiveSection={setActiveSection} />
      
      <main className="pt-24 pb-20 px-6">
        <AnimatePresence mode="wait">
          {activeSection === 'home' && (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Hero onStart={setActiveSection} />
              
              {/* Feature Grid */}
              <section className="max-w-7xl mx-auto mt-32 grid md:grid-cols-3 gap-8">
                {[
                  { id: 'chat', title: '知识问答', desc: '与 AI 专家对话，探索商周文明的奥秘。', icon: MessageSquare, color: 'bg-blue-500/10 text-blue-600' },
                  { id: 'completion', title: '残字补全', desc: '智能识别残缺笔画，还原古文字最初形态。', icon: PenTool, color: 'bg-purple-500/10 text-purple-600' },
                  { id: 'recognition', title: '拓片识别', desc: '高精度 OCR 技术，秒级识别复杂拓片文字。', icon: Scan, color: 'bg-emerald-500/10 text-emerald-600' },
                  { id: 'rejoining', title: '碎片缀合', desc: '数字化缀合工具，助力甲骨碎片拼合研究。', icon: Puzzle, color: 'bg-orange-500/10 text-orange-600' },
                  { id: 'game', title: '趣味游戏', desc: '寓教于乐，在挑战中掌握甲骨文基础知识。', icon: Gamepad2, color: 'bg-rose-500/10 text-rose-600' },
                  { id: 'library', title: '文献库', desc: '收录海量甲骨学研究文献与数字化拓片。', icon: BookOpen, color: 'bg-amber-500/10 text-amber-600' },
                ].map((f) => (
                  <motion.div
                    whileHover={{ y: -5 }}
                    key={f.id}
                    onClick={() => f.id !== 'library' && setActiveSection(f.id as Section)}
                    className="glass-card p-8 cursor-pointer group hover:border-bronze/40 transition-all"
                  >
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-6", f.color)}>
                      <f.icon size={24} />
                    </div>
                    <h3 className="text-xl font-serif font-bold mb-3 flex items-center justify-between">
                      {f.title}
                      <ChevronRight className="opacity-0 group-hover:opacity-100 transition-opacity" size={18} />
                    </h3>
                    <p className="text-ink/60 text-sm leading-relaxed">{f.desc}</p>
                  </motion.div>
                ))}
              </section>

              {/* Stats / Impact */}
              <section className="max-w-7xl mx-auto mt-40 py-20 border-y border-bronze/10 flex flex-wrap justify-around gap-12 text-center">
                <div>
                  <div className="text-4xl font-serif font-bold text-ink mb-2">5,000+</div>
                  <div className="text-sm text-ink/40 uppercase tracking-widest">收录单字</div>
                </div>
                <div>
                  <div className="text-4xl font-serif font-bold text-ink mb-2">150,000+</div>
                  <div className="text-sm text-ink/40 uppercase tracking-widest">数字化拓片</div>
                </div>
                <div>
                  <div className="text-4xl font-serif font-bold text-ink mb-2">98.5%</div>
                  <div className="text-sm text-ink/40 uppercase tracking-widest">识别准确率</div>
                </div>
                <div>
                  <div className="text-4xl font-serif font-bold text-ink mb-2">120+</div>
                  <div className="text-sm text-ink/40 uppercase tracking-widest">合作研究机构</div>
                </div>
              </section>
            </motion.div>
          )}

          {activeSection === 'chat' && (
            <motion.div key="chat" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="max-w-4xl mx-auto mb-12 text-center">
                <h2 className="text-4xl font-serif font-bold mb-4">甲骨知识助手</h2>
                <p className="text-ink/60">您可以询问任何关于甲骨文的问题，例如：“‘日’字在甲骨文中怎么写？”</p>
              </div>
              <ChatSection />
            </motion.div>
          )}

          {activeSection === 'completion' && (
            <motion.div key="completion" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <div className="max-w-4xl mx-auto mb-12 text-center">
                <h2 className="text-4xl font-serif font-bold mb-4">残字补全系统</h2>
                <p className="text-ink/60">利用深度学习模型，预测并补全甲骨文残缺部分。</p>
              </div>
              <CompletionSection />
            </motion.div>
          )}

          {activeSection === 'recognition' && (
            <motion.div key="recognition" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="max-w-4xl mx-auto mb-12 text-center">
                <h2 className="text-4xl font-serif font-bold mb-4">拓片智能识别</h2>
                <p className="text-ink/60">上传甲骨拓片照片，系统将自动提取并识别其中的文字信息。</p>
              </div>
              <RecognitionSection />
            </motion.div>
          )}

          {activeSection === 'rejoining' && (
            <motion.div key="rejoining" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <RejoiningSection />
            </motion.div>
          )}

          {activeSection === 'game' && (
            <motion.div key="game" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="max-w-4xl mx-auto mb-12 text-center">
                <h2 className="text-4xl font-serif font-bold mb-4">趣味甲骨挑战</h2>
                <p className="text-ink/60">在游戏中学习，感受古文字的独特魅力。</p>
              </div>
              <GameSection />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-ink text-parchment/60 py-12 px-6 border-t border-bronze/20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-bronze rounded flex items-center justify-center text-white font-serif font-bold">契</div>
            <span className="text-lg font-serif font-bold text-parchment tracking-widest">契文智联</span>
          </div>
          <div className="flex gap-8 text-sm">
            <a href="#" className="hover:text-bronze transition-colors">关于我们</a>
            <a href="#" className="hover:text-bronze transition-colors">学术支持</a>
            <a href="#" className="hover:text-bronze transition-colors">隐私政策</a>
            <a href="#" className="hover:text-bronze transition-colors">联系我们</a>
          </div>
          <div className="text-xs">
            © 2026 契文智联 · 甲骨文数字化研究平台
          </div>
        </div>
      </footer>
    </div>
  );
}
