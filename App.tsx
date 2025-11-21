import React, { useState, useRef, useEffect } from 'react';
import { CaseType, GamePhase, CaseFile, ChatMessage } from './types';
import { generateCase, evaluateArgument } from './services/geminiService';
import ProgressBar from './components/ProgressBar';
import CourtroomVisuals from './components/CourtroomVisuals';
import { AlertCircle, Scale, Briefcase, FileText, Send, Gavel, ArrowRight, RefreshCw } from 'lucide-react';

const App: React.FC = () => {
  // Game State
  const [phase, setPhase] = useState<GamePhase>('MENU');
  const [currentCase, setCurrentCase] = useState<CaseFile | null>(null);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [judgeSentiment, setJudgeSentiment] = useState<number>(50); // Starts at 50/100
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [verdict, setVerdict] = useState<'WIN' | 'LOSE' | 'PARTIAL' | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history]);

  // --- Actions ---

  const handleStartGame = async (type: CaseType) => {
    setPhase('GENERATING_CASE');
    setLoadingMessage('جاري إعداد ملف القضية...');
    try {
      const newCase = await generateCase(type);
      setCurrentCase(newCase);
      setPhase('CASE_FILE');
    } catch (error) {
      console.error(error);
      setPhase('MENU');
      alert("حدث خطأ أثناء إنشاء القضية. يرجى المحاولة مرة أخرى.");
    }
  };

  const enterCourtroom = () => {
    setHistory([
      { sender: 'system', text: 'بدأت الجلسة. القاضي ينتظر مرافعتك الافتتاحية.' },
      { sender: 'judge', text: 'تفضل يا حضرة المحامي، اعرض قضيتك.' }
    ]);
    setJudgeSentiment(50);
    setPhase('COURTROOM');
  };

  const submitArgument = async () => {
    if (!userInput.trim() || !currentCase) return;

    const userMsg: ChatMessage = { sender: 'lawyer', text: userInput };
    setHistory(prev => [...prev, userMsg]);
    setUserInput('');
    setIsLoading(true);
    setLoadingMessage('القاضي يفكر...');

    try {
      const result = await evaluateArgument(currentCase, [...history, userMsg], userMsg.text, judgeSentiment);

      // Update Sentiment
      const newScore = Math.min(100, Math.max(0, judgeSentiment + result.sentiment_score));
      setJudgeSentiment(newScore);

      // Add Judge Response
      const judgeMsg: ChatMessage = { 
        sender: 'judge', 
        text: result.reply,
        sentimentChange: result.sentiment_score
      };
      setHistory(prev => [...prev, judgeMsg]);

      // Check Verdict
      if (result.is_final_verdict) {
        setTimeout(() => {
          setVerdict(result.verdict_result || 'LOSE');
          setPhase('VERDICT');
        }, 2000);
      } else if (newScore <= 10) {
        // Lose by low score
         setTimeout(() => {
          setVerdict('LOSE');
          setPhase('VERDICT');
        }, 1500);
      } else if (newScore >= 95) {
          // Early win
           setTimeout(() => {
            setVerdict('WIN');
            setPhase('VERDICT');
          }, 1500);
      }

    } catch (error) {
      console.error(error);
      setHistory(prev => [...prev, { sender: 'system', text: 'حدث خطأ في الاتصال بالقاضي.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetGame = () => {
    setPhase('MENU');
    setCurrentCase(null);
    setHistory([]);
    setJudgeSentiment(50);
    setVerdict(null);
    setUserInput('');
  };

  // --- Renders ---

  if (phase === 'MENU') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-100 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-xl overflow-hidden border border-stone-200">
          <div className="bg-slate-900 p-8 text-center">
            <Scale className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-white mb-2 font-ink">المحامي الذكي</h1>
            <p className="text-slate-400">محاكاة قاعة المحكمة بالذكاء الاصطناعي</p>
          </div>
          <div className="p-6 space-y-4">
            <p className="text-stone-600 text-center mb-6 font-ink text-xl">اختر نوع القضية للبدء في الدفاع عن موكلك:</p>
            
            {(Object.values(CaseType) as CaseType[]).map((type) => (
              <button
                key={type}
                onClick={() => handleStartGame(type)}
                className="w-full p-4 bg-stone-50 hover:bg-amber-50 border border-stone-200 hover:border-amber-300 rounded-lg flex items-center justify-between transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-md shadow-sm group-hover:bg-amber-100 text-stone-600">
                     {type === CaseType.CRIMINAL ? <AlertCircle size={20}/> : type === CaseType.CIVIL ? <Briefcase size={20}/> : <FileText size={20}/>}
                  </div>
                  <span className="font-bold text-2xl text-stone-800 font-ink">{type}</span>
                </div>
                <ArrowRight className="text-stone-400 group-hover:text-amber-600 rotate-180" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'GENERATING_CASE') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-100 p-4">
        <div className="animate-spin mb-4">
          <RefreshCw size={40} className="text-amber-600" />
        </div>
        <p className="text-xl text-stone-700 font-medium animate-pulse font-ink">...جاري إعداد ملف القضية</p>
      </div>
    );
  }

  if (phase === 'CASE_FILE' && currentCase) {
    return (
      <div className="min-h-screen bg-stone-100 p-4 flex items-center justify-center">
        <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg border-t-8 border-amber-800">
          <div className="p-6 md:p-8">
            <div className="flex justify-between items-start mb-6 border-b border-stone-200 pb-4">
                <div>
                    <h2 className="text-4xl font-bold text-stone-900 mb-2 font-ink">{currentCase.title}</h2>
                    <span className="inline-block px-3 py-1 bg-stone-200 text-stone-700 text-sm rounded-full ml-2">{currentCase.type}</span>
                    <span className="inline-block px-3 py-1 bg-red-100 text-red-700 text-sm rounded-full">صعوبة: {currentCase.difficulty}</span>
                </div>
                <FileText size={32} className="text-stone-300" />
            </div>

            <div className="space-y-6 text-stone-700">
              <div className="bg-stone-50 p-5 rounded-md border border-stone-200 shadow-inner transform rotate-[0.5deg]">
                <h3 className="font-bold text-stone-900 mb-2 text-2xl font-ink">ملخص القضية:</h3>
                <p className="leading-relaxed font-ink text-2xl">{currentCase.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white p-4 border border-stone-200 rounded">
                      <h3 className="font-bold text-stone-900 mb-2 text-2xl font-ink">الحقائق:</h3>
                      <ul className="list-disc list-inside space-y-2 text-xl font-ink">
                        {currentCase.facts.map((fact, i) => (
                          <li key={i}>{fact}</li>
                        ))}
                      </ul>
                  </div>
                  <div className="bg-white p-4 border border-stone-200 rounded">
                      <h3 className="font-bold text-stone-900 mb-2 text-2xl font-ink">الأدلة المتاحة:</h3>
                      <ul className="space-y-2">
                        {currentCase.evidence.map((ev, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm bg-amber-50 p-2 rounded border border-amber-100">
                             <Briefcase size={16} className="mt-1 text-amber-700 flex-shrink-0"/>
                             <div className="font-ink text-xl leading-tight">
                               <span className="font-bold">{ev.name}:</span> {ev.description}
                             </div>
                          </li>
                        ))}
                      </ul>
                  </div>
              </div>

              <div className="bg-slate-900 text-white p-4 rounded-md mt-4 border-l-4 border-amber-500">
                <h3 className="font-bold text-amber-400 mb-1 text-2xl font-ink">الهدف:</h3>
                <p className="font-ink text-2xl">{currentCase.objective}</p>
              </div>
            </div>

            <button 
              onClick={enterCourtroom}
              className="w-full mt-8 bg-amber-700 hover:bg-amber-800 text-white font-bold py-4 px-6 rounded-lg shadow-md transition-colors flex justify-center items-center gap-2 font-ink text-2xl"
            >
              <Gavel size={24} />
              دخول قاعة المحكمة
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'VERDICT') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-900 p-4 text-center">
        <div className={`max-w-md w-full bg-white rounded-xl shadow-2xl p-8 border-t-8 ${verdict === 'WIN' ? 'border-emerald-600' : verdict === 'PARTIAL' ? 'border-yellow-500' : 'border-red-600'}`}>
          
          <div className="mb-6">
            {verdict === 'WIN' && <div className="text-6xl mb-2">⚖️ ✨</div>}
            {verdict === 'LOSE' && <div className="text-6xl mb-2">⚖️ 🚫</div>}
            {verdict === 'PARTIAL' && <div className="text-6xl mb-2">⚖️ ⚠️</div>}
          </div>

          <h2 className="text-4xl font-bold mb-2 text-stone-900 font-ink">
            {verdict === 'WIN' ? 'حكم لصالحك!' : verdict === 'LOSE' ? 'خسرت القضية' : 'حكم جزئي'}
          </h2>
          
          <p className="text-stone-600 mb-8 font-ink text-2xl">
             {verdict === 'WIN' ? 'مبروك! لقد استطعت إقناع القاضي بحجتك القوية.' : 
              verdict === 'LOSE' ? 'للأسف، لم تكن الحجج كافية لإقناع المحكمة.' : 
              'لقد حصلت على بعض المكاسب، لكن الحكم لم يكن كاملاً.'}
          </p>

          <div className="flex gap-3 justify-center">
            <button onClick={resetGame} className="px-6 py-3 bg-stone-800 text-white rounded-lg hover:bg-stone-700 font-medium flex items-center gap-2 font-ink text-xl">
               <RefreshCw size={18} /> قضية جديدة
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-200 flex flex-col md:flex-row">
      {/* Left Panel (Info & Evidence) - Desktop only, or accessible via menu on mobile */}
      <div className="hidden md:block w-1/3 lg:w-1/4 bg-stone-100 border-l border-stone-300 p-4 overflow-y-auto">
        <h2 className="font-bold text-stone-800 mb-4 flex items-center gap-2 border-b pb-2 border-stone-300 font-ink text-2xl">
          <Briefcase size={18} /> ملف القضية
        </h2>
        {currentCase && (
          <div className="space-y-4 text-stone-700 font-ink text-xl">
             <div>
               <p className="font-bold">الموكل:</p>
               <p>{currentCase.clientName}</p>
             </div>
             <div>
               <p className="font-bold">الخصم:</p>
               <p>{currentCase.opponentName}</p>
             </div>
             <div>
                <p className="font-bold mb-1">الأدلة:</p>
                <ul className="space-y-2">
                  {currentCase.evidence.map((ev, i) => (
                    <li key={i} className="bg-white p-2 rounded border border-stone-200 text-lg shadow-sm">
                      <strong className="text-amber-700 block mb-1">{ev.name}</strong>
                      {ev.description}
                    </li>
                  ))}
                </ul>
             </div>
             <div className="bg-amber-50 p-3 rounded border border-amber-100 text-amber-900">
                <strong>الهدف: </strong> {currentCase.objective}
             </div>
          </div>
        )}
      </div>

      {/* Main Courtroom Area */}
      <div className="flex-1 flex flex-col max-h-screen">
        {/* Header / Visuals */}
        <div className="bg-stone-900 p-4 shrink-0 shadow-lg z-10">
             <div className="max-w-3xl mx-auto">
                <CourtroomVisuals judgeSpeaking={history.length > 0 && history[history.length-1].sender === 'judge' && !isLoading} />
                <ProgressBar value={judgeSentiment} label="اقتناع القاضي" />
             </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-stone-200 scrollbar-hide" id="chat-container">
          <div className="max-w-3xl mx-auto space-y-4 pb-4">
            {history.map((msg, index) => {
              const isUser = msg.sender === 'lawyer';
              const isSystem = msg.sender === 'system';
              return (
                <div key={index} className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}>
                  {isSystem ? (
                    <div className="w-full text-center my-2">
                        <span className="inline-block px-4 py-1 bg-stone-300 text-stone-700 text-xs rounded-full font-ink text-xl">{msg.text}</span>
                    </div>
                  ) : (
                    <div className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl shadow-sm ${
                      isUser 
                        ? 'bg-slate-800 text-white rounded-br-none' 
                        : 'bg-white text-stone-800 rounded-bl-none border border-stone-200'
                    }`}>
                      <div className="text-xs opacity-50 mb-1 font-bold font-sans">
                        {isUser ? 'أنت (المحامي)' : 'القاضي'}
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap font-ink text-2xl">{msg.text}</p>
                      
                      {/* Sentiment indicator for judge messages */}
                      {msg.sender === 'judge' && msg.sentimentChange !== undefined && (
                         <div className={`text-xs mt-2 font-bold font-sans ${msg.sentimentChange > 0 ? 'text-emerald-600' : msg.sentimentChange < 0 ? 'text-red-600' : 'text-stone-400'}`}>
                           {msg.sentimentChange > 0 ? `+${msg.sentimentChange} نقطة` : msg.sentimentChange < 0 ? `${msg.sentimentChange} نقطة` : 'محايد'}
                         </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            
            {isLoading && (
              <div className="flex justify-end animate-pulse">
                <div className="bg-stone-300 h-10 w-32 rounded-xl rounded-bl-none"></div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-stone-300 p-4 shrink-0">
          <div className="max-w-3xl mx-auto flex gap-2">
            <input 
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !isLoading && submitArgument()}
              placeholder="اكتب مرافعتك أو ردك هنا..."
              className="flex-1 p-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 text-right bg-stone-50 font-ink text-xl"
              disabled={isLoading}
            />
            <button 
              onClick={submitArgument} 
              disabled={isLoading || !userInput.trim()}
              className={`p-3 rounded-lg text-white transition-colors flex items-center justify-center min-w-[60px] ${isLoading || !userInput.trim() ? 'bg-stone-400 cursor-not-allowed' : 'bg-amber-700 hover:bg-amber-800'}`}
            >
              {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Send size={20} className="rotate-180" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;