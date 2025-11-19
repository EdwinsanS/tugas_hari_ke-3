import React, { useState, useEffect } from 'react';
import { Wallet, Plus, CheckCircle, Coins, Users, ChevronRight, Loader2, FileText, GraduationCap, Send } from 'lucide-react';

// --- Mock Data & Types ---
const INITIAL_SURVEYS = [
  {
    id: 1,
    creator: "0x123...890",
    title: "Pengaruh AI terhadap Kualitas Skripsi Mahasiswa",
    description: "Survey ini bertujuan untuk meneliti penggunaan ChatGPT dikalangan mahasiswa semester akhir.",
    reward: 5,
    respondents: 12,
    questions: [
      { id: 'q1', text: "Seberapa sering Anda menggunakan AI?", type: "choice", options: ["Setiap hari", "Jarang", "Tidak pernah"] },
      { id: 'q2', text: "Apakah AI membantu mempercepat pengerjaan?", type: "choice", options: ["Ya", "Tidak", "Mungkin"] }
    ]
  },
  {
    id: 2,
    creator: "0xabc...def",
    title: "Preferensi Makanan Kantin Teknik",
    description: "Bantu kami menentukan menu baru untuk kantin fakultas.",
    reward: 2,
    respondents: 45,
    questions: [
      { id: 'q1', text: "Makanan apa yang paling Anda sukai?", type: "text" }
    ]
  }
];

// --- Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false, icon: Icon }) => {
  const baseStyle = "px-4 py-2 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/30",
    secondary: "bg-slate-800 hover:bg-slate-700 text-blue-200 border border-slate-700",
    outline: "border-2 border-blue-500 text-blue-500 hover:bg-blue-500/10",
    ghost: "text-slate-400 hover:text-white hover:bg-slate-800"
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {Icon && <Icon size={18} />}
      {children}
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
    <input 
      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
      {...props}
    />
  </div>
);

const Card = ({ children, className = '' }) => (
  <div className={`bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 ${className}`}>
    {children}
  </div>
);

// --- Main Application ---

export default function SuiSurveyApp() {
  // State
  const [view, setView] = useState('home'); // home, create, detail
  const [wallet, setWallet] = useState({ connected: false, address: '', balance: 0 });
  const [surveys, setSurveys] = useState(INITIAL_SURVEYS);
  const [activeSurvey, setActiveSurvey] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Form States
  const [newSurvey, setNewSurvey] = useState({ title: '', description: '', reward: 1, questions: [] });
  const [tempQuestion, setTempQuestion] = useState('');
  const [answers, setAnswers] = useState({});

  // Load data mock
  useEffect(() => {
    const storedWallet = localStorage.getItem('sui_wallet');
    if (storedWallet) setWallet(JSON.parse(storedWallet));
    
    const storedSurveys = localStorage.getItem('sui_surveys');
    if (storedSurveys) setSurveys(JSON.parse(storedSurveys));
  }, []);

  // Save data mock
  useEffect(() => {
    localStorage.setItem('sui_surveys', JSON.stringify(surveys));
  }, [surveys]);

  useEffect(() => {
    localStorage.setItem('sui_wallet', JSON.stringify(wallet));
  }, [wallet]);

  // Helpers
  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const connectWallet = () => {
    setIsLoading(true);
    setTimeout(() => {
      const mockAddress = '0x' + Math.random().toString(16).substr(2, 40);
      setWallet({ connected: true, address: mockAddress, balance: 100 }); // Initial mock balance
      setIsLoading(false);
      showNotification("Wallet Connected Successfully!");
    }, 1000);
  };

  const handleCreateSurvey = () => {
    if (!newSurvey.title || newSurvey.questions.length === 0) {
      showNotification("Judul dan minimal 1 pertanyaan wajib diisi", "error");
      return;
    }
    
    setIsLoading(true);
    // Simulate blockchain transaction
    setTimeout(() => {
      const surveyData = {
        ...newSurvey,
        id: Date.now(),
        creator: wallet.address,
        respondents: 0,
      };
      setSurveys([surveyData, ...surveys]);
      setWallet(prev => ({ ...prev, balance: prev.balance - (newSurvey.reward * 10) })); // Mock locking funds
      setIsLoading(false);
      setView('home');
      setNewSurvey({ title: '', description: '', reward: 1, questions: [] });
      showNotification("Survey berhasil dibuat di jaringan Sui (Testnet)!");
    }, 1500);
  };

  const handleAddQuestion = () => {
    if (!tempQuestion) return;
    setNewSurvey(prev => ({
      ...prev,
      questions: [...prev.questions, { id: Date.now(), text: tempQuestion, type: 'text' }]
    }));
    setTempQuestion('');
  };

  const handleSubmitResponse = () => {
    setIsLoading(true);
    // Simulate Blockchain Transaction for Reward
    setTimeout(() => {
      const updatedSurveys = surveys.map(s => 
        s.id === activeSurvey.id ? { ...s, respondents: s.respondents + 1 } : s
      );
      setSurveys(updatedSurveys);
      setWallet(prev => ({ ...prev, balance: prev.balance + activeSurvey.reward }));
      setIsLoading(false);
      setView('home');
      setAnswers({});
      setActiveSurvey(null);
      showNotification(`Survey Terkirim! Anda menerima ${activeSurvey.reward} SUI`);
    }, 2000);
  };

  // --- Views ---

  const Header = () => (
    <nav className="flex items-center justify-between mb-8 py-4">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('home')}>
        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-cyan-300 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
          <span className="text-slate-900 font-bold text-xl">S</span>
        </div>
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">SuiSurvey</h1>
          <p className="text-xs text-blue-400">Decentralized Research</p>
        </div>
      </div>

      {wallet.connected ? (
        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end mr-2">
            <span className="text-xs text-slate-400">Balance</span>
            <span className="text-blue-300 font-mono font-bold">{wallet.balance.toFixed(2)} SUI</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 px-3 py-2 rounded-xl">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm font-mono text-slate-300">
              {wallet.address.substring(0, 6)}...{wallet.address.substring(wallet.address.length - 4)}
            </span>
          </div>
        </div>
      ) : (
        <Button onClick={connectWallet} disabled={isLoading} icon={Wallet}>
          {isLoading ? 'Connecting...' : 'Connect Wallet'}
        </Button>
      )}
    </nav>
  );

  const Hero = () => (
    <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-cyan-600 rounded-3xl p-8 mb-10 text-white shadow-2xl shadow-blue-900/20">
      <div className="relative z-10 max-w-2xl">
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-sm font-medium mb-4 border border-white/20">
          <GraduationCap size={16} />
          <span>Solusi Skripsi & Tugas Akhir</span>
        </div>
        <h2 className="text-4xl font-bold mb-4 leading-tight">Dapatkan Responden Lebih Cepat dengan Insentif Crypto.</h2>
        <p className="text-blue-100 mb-6 text-lg">
          Platform terdesentralisasi di jaringan Sui untuk menyebar kuesioner dan mendapatkan reward instan. Transparan, Cepat, dan Aman.
        </p>
        <div className="flex gap-3">
          <button 
            onClick={() => wallet.connected ? setView('create') : connectWallet()}
            className="bg-white text-blue-600 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition shadow-lg"
          >
            Buat Survey Sekarang
          </button>
          <button className="px-6 py-3 rounded-xl font-bold hover:bg-white/10 transition border border-white/30">
            Pelajari Cara Kerja
          </button>
        </div>
      </div>
      {/* Abstract Shapes */}
      <div className="absolute -right-10 -bottom-20 w-64 h-64 bg-cyan-400 rounded-full blur-3xl opacity-30"></div>
      <div className="absolute top-0 right-20 w-32 h-32 bg-blue-400 rounded-full blur-2xl opacity-20"></div>
    </div>
  );

  const CreateSurveyView = () => (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => setView('home')} className="p-2 hover:bg-slate-800 rounded-full transition">
          <ChevronRight className="rotate-180 text-slate-400" />
        </button>
        <h2 className="text-2xl font-bold text-white">Buat Survey Baru</h2>
      </div>

      <Card className="mb-6">
        <h3 className="text-lg font-semibold text-blue-400 mb-4">Detail Umum</h3>
        <Input 
          label="Judul Penelitian/Skripsi" 
          placeholder="Contoh: Analisis Perilaku Konsumen..." 
          value={newSurvey.title}
          onChange={(e) => setNewSurvey({...newSurvey, title: e.target.value})}
        />
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-400 mb-1">Deskripsi Singkat</label>
          <textarea 
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all h-24"
            placeholder="Jelaskan tujuan survey Anda..."
            value={newSurvey.description}
            onChange={(e) => setNewSurvey({...newSurvey, description: e.target.value})}
          />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <Input 
              label="Reward per Responden (SUI)" 
              type="number" 
              min="0.1"
              step="0.1"
              value={newSurvey.reward}
              onChange={(e) => setNewSurvey({...newSurvey, reward: parseFloat(e.target.value)})}
            />
          </div>
          <div className="flex-1">
             <div className="mb-4">
                <label className="block text-sm font-medium text-slate-400 mb-1">Target Responden</label>
                <input disabled value="Unlimited (Demo)" className="w-full bg-slate-800 border border-slate-700 text-slate-500 rounded-lg px-4 py-3 cursor-not-allowed" />
             </div>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-blue-400 mb-4">Daftar Pertanyaan</h3>
        
        {newSurvey.questions.map((q, idx) => (
          <div key={q.id} className="bg-slate-900 p-4 rounded-lg mb-3 border border-slate-700 flex justify-between items-center">
            <span className="text-white"><span className="text-blue-500 mr-2">{idx + 1}.</span>{q.text}</span>
          </div>
        ))}

        <div className="flex gap-2 mt-4">
          <input 
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Tulis pertanyaan baru..."
            value={tempQuestion}
            onChange={(e) => setTempQuestion(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddQuestion()}
          />
          <Button onClick={handleAddQuestion} variant="secondary" icon={Plus}>Tambah</Button>
        </div>
      </Card>

      <div className="mt-8 flex justify-end gap-4">
        <Button variant="ghost" onClick={() => setView('home')}>Batal</Button>
        <Button onClick={handleCreateSurvey} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="animate-spin mr-2" size={18} />
              Deploying to Sui...
            </>
          ) : (
            <>
              <Send size={18} className="mr-2" />
              Publikasikan Survey
            </>
          )}
        </Button>
      </div>
    </div>
  );

  const SurveyDetailView = () => (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <button onClick={() => setView('home')} className="flex items-center text-slate-400 hover:text-white mb-6 transition">
        <ChevronRight className="rotate-180 mr-1" size={16} /> Kembali ke Dashboard
      </button>

      <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-8 shadow-2xl mb-6">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-2xl font-bold text-white leading-snug">{activeSurvey.title}</h2>
          <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm font-bold border border-green-500/30 whitespace-nowrap">
            +{activeSurvey.reward} SUI
          </div>
        </div>
        <p className="text-slate-400 mb-6">{activeSurvey.description}</p>
        
        <div className="flex items-center gap-4 text-sm text-slate-500 border-t border-slate-700 pt-4">
          <div className="flex items-center gap-1">
            <Users size={14} />
            <span>{activeSurvey.respondents} Responden</span>
          </div>
          <div className="flex items-center gap-1">
            <FileText size={14} />
            <span>{activeSurvey.questions.length} Pertanyaan</span>
          </div>
          <div className="ml-auto font-mono text-xs">
            Creator: {activeSurvey.creator.substring(0,8)}...
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {activeSurvey.questions.map((q, idx) => (
          <Card key={q.id} className="border-l-4 border-l-blue-500">
            <label className="block text-lg font-medium text-white mb-3">
              <span className="text-blue-400 mr-2">{idx + 1}.</span>
              {q.text}
            </label>
            {q.type === 'choice' ? (
               <div className="space-y-2">
                 {q.options.map((opt) => (
                   <label key={opt} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700/50 cursor-pointer transition border border-transparent hover:border-slate-600">
                     <input 
                        type="radio" 
                        name={q.id} 
                        className="w-4 h-4 text-blue-500 focus:ring-blue-500 bg-slate-900 border-slate-600"
                        onChange={() => setAnswers({...answers, [q.id]: opt})}
                     />
                     <span className="text-slate-300">{opt}</span>
                   </label>
                 ))}
               </div>
            ) : (
              <textarea 
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                rows="2"
                placeholder="Jawaban Anda..."
                onChange={(e) => setAnswers({...answers, [q.id]: e.target.value})}
              />
            )}
          </Card>
        ))}
      </div>

      <div className="mt-8 mb-20">
        <Button 
          className="w-full py-4 text-lg" 
          onClick={handleSubmitResponse}
          disabled={Object.keys(answers).length < activeSurvey.questions.length || isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin mr-2" />
              Verifying on Blockchain...
            </>
          ) : (
            "Submit Jawaban & Klaim Reward"
          )}
        </Button>
        <p className="text-center text-slate-500 text-sm mt-3">
          Dengan submit, alamat wallet Anda akan tercatat di smart contract sebagai responden.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-200 selection:bg-blue-500/30">
      {notification && (
        <div className={`fixed top-5 right-5 z-50 px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce-in border ${notification.type === 'error' ? 'bg-red-500/10 border-red-500 text-red-400' : 'bg-green-500/10 border-green-500 text-green-400'}`}>
          {notification.type === 'success' ? <CheckCircle size={20} /> : <Loader2 size={20} />}
          <span className="font-medium">{notification.msg}</span>
        </div>
      )}

      <div className="container mx-auto px-4 max-w-5xl">
        <Header />

        {view === 'home' && (
          <>
            <Hero />
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Coins className="text-yellow-400" />
                Survey Berbayar (Earn Crypto)
              </h3>
              <div className="flex gap-2">
                <select className="bg-slate-900 border border-slate-700 text-slate-400 rounded-lg px-3 py-2 text-sm outline-none">
                  <option>Terbaru</option>
                  <option>Reward Tertinggi</option>
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 pb-20">
              {surveys.map(survey => (
                <div 
                  key={survey.id} 
                  className="group bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 cursor-pointer relative overflow-hidden"
                  onClick={() => {
                    if(!wallet.connected) {
                       showNotification("Mohon connect wallet terlebih dahulu", "error");
                       return;
                    }
                    setActiveSurvey(survey);
                    setView('detail');
                  }}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition duration-500">
                    <Coins size={100} className="text-blue-400 -rotate-12 transform translate-x-4 -translate-y-4" />
                  </div>
                  
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-slate-800 px-3 py-1 rounded-full text-xs text-slate-400 border border-slate-700">
                      Riset Akademik
                    </div>
                    <div className="text-green-400 font-bold bg-green-400/10 px-3 py-1 rounded-lg border border-green-400/20 z-10">
                      {survey.reward} SUI
                    </div>
                  </div>

                  <h4 className="text-lg font-bold text-white mb-2 group-hover:text-blue-400 transition">{survey.title}</h4>
                  <p className="text-slate-400 text-sm mb-6 line-clamp-2">{survey.description}</p>

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-800">
                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                      <Users size={14} />
                      <span>{survey.respondents} Responden</span>
                    </div>
                    <span className="text-blue-500 text-sm font-medium flex items-center gap-1 group-hover:translate-x-1 transition">
                      Ikuti Survey <ChevronRight size={14} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {view === 'create' && <CreateSurveyView />}
        {view === 'detail' && activeSurvey && <SurveyDetailView />}

      </div>
    </div>
  );
}