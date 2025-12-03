import React, { useState, useEffect } from 'react';
import { Key, Save, CheckCircle2, XCircle, Loader2, ShieldCheck, Download } from 'lucide-react';
import { getStoredKey, saveKey, validateApiKey, removeKey } from '../services/geminiService';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState<'IDLE' | 'TESTING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      const stored = getStoredKey();
      if (stored) setApiKey(stored);
      setStatus('IDLE');
      setErrorMsg('');
    }
  }, [isOpen]);

  const handleTestAndSave = async () => {
    if (!apiKey.trim()) {
      setErrorMsg("키를 입력해주세요.");
      return;
    }

    setStatus('TESTING');
    setErrorMsg('');

    const isValid = await validateApiKey(apiKey);

    if (isValid) {
      saveKey(apiKey);
      setStatus('SUCCESS');
      setTimeout(() => {
        onClose();
      }, 1500);
    } else {
      setStatus('ERROR');
      setErrorMsg("연결에 실패했습니다. 올바른 Gemini API 키인지 확인해주세요.");
    }
  };

  const handleClear = () => {
    removeKey();
    setApiKey('');
    setStatus('IDLE');
    setErrorMsg("키가 삭제되었습니다.");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden animate-float-up">
        {/* Header */}
        <div className="bg-sky-50 p-6 border-b border-sky-100 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center text-sky-500">
              <Key size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 soft-font">열쇠 꾸러미</h2>
              <p className="text-xs text-sky-600">AI 친구를 만나기 위한 준비물</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <XCircle size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          <div className="text-sm text-slate-500 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <p className="mb-2 font-bold text-slate-700">🔒 안전하게 보관해요</p>
            디딤돌은 여러분의 API 키를 서버로 전송하지 않습니다. 
            브라우저에 안전하게 암호화되어 저장되며, 오직 AI와 대화할 때만 사용됩니다.
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600 ml-1">Google Gemini API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AI Studio에서 발급받은 키를 입력하세요"
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 text-slate-700 focus:outline-none focus:border-sky-300 transition-colors"
            />
            {errorMsg && (
                <p className={`text-xs ml-1 ${status === 'SUCCESS' ? 'text-green-500' : 'text-red-400'}`}>
                    {errorMsg}
                </p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
                onClick={handleClear}
                className="px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-50 text-sm font-medium transition-colors"
            >
                삭제
            </button>
            <button
              onClick={handleTestAndSave}
              disabled={status === 'TESTING' || !apiKey}
              className={`
                flex-1 flex items-center justify-center py-3 rounded-xl font-bold text-white shadow-md transition-all
                ${status === 'SUCCESS' ? 'bg-green-500 hover:bg-green-600' : 'bg-sky-400 hover:bg-sky-500'}
                ${(status === 'TESTING' || !apiKey) ? 'opacity-70 cursor-not-allowed' : ''}
              `}
            >
              {status === 'TESTING' ? (
                <>
                  <Loader2 size={18} className="animate-spin mr-2" />
                  연결 확인 중...
                </>
              ) : status === 'SUCCESS' ? (
                <>
                  <CheckCircle2 size={18} className="mr-2" />
                  연결 성공!
                </>
              ) : (
                <>
                  <ShieldCheck size={18} className="mr-2" />
                  저장 및 테스트
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
