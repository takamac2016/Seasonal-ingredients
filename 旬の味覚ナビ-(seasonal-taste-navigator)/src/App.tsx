/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Calendar, Fish, Leaf, Apple, Search, Loader2, UtensilsCrossed, Info, Tag, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CATEGORIES = [
  { id: '野菜', icon: Leaf, label: '野菜', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: '魚', icon: Fish, label: '魚介類', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'くだもの', icon: Apple, label: 'くだもの', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  { id: 'その他', icon: UtensilsCrossed, label: 'その他', color: 'bg-stone-50 text-stone-700 border-stone-200' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'browse' | 'search'>('browse');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('野菜');
  const [foodName, setFoodName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchSeasonalFood = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `日付: ${date}, ジャンル: ${category} の旬の食べ物を教えてください。
        
        以下の形式で回答してください：
        1. 代表的な食材（3〜5つ）とその特徴
        2. 美味しい選び方や保存方法のワンポイントアドバイス
        3. その食材を使ったおすすめの簡単な食べ方
        
        回答は親しみやすく、かつ専門的な視点を含めてください。`,
        config: {
          systemInstruction: "あなたは日本の食文化と旬の食材に精通した専門家です。ユーザーが指定した日付とジャンルに基づき、その時期に最も美味しい（旬の）食材を提案します。地域差がある場合は、一般的な日本の状況をベースにしてください。",
        },
      });

      setResult(response.text || "情報を取得できませんでした。");
    } catch (err) {
      console.error(err);
      setError("AIとの通信中にエラーが発生しました。時間をおいて再度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  const searchFoodSeason = async () => {
    if (!foodName.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `食材名: ${foodName} の旬の時期と特徴を教えてください。
        
        以下の形式で回答してください：
        1. 旬の時期（月単位で具体的に）
        2. その食材が最も美味しい時期の見分け方
        3. 産地による違いや、旬の時期ならではの栄養価・特徴
        4. おすすめの保存方法や調理法
        
        回答は親しみやすく、かつ専門的な視点を含めてください。`,
        config: {
          systemInstruction: "あなたは日本の食文化と旬の食材に精通した専門家です。ユーザーが指定した食材名に基づき、その食材の旬の時期や特徴を詳しく解説します。地域差がある場合は、一般的な日本の状況をベースにしてください。",
        },
      });

      setResult(response.text || "情報を取得できませんでした。");
    } catch (err) {
      console.error(err);
      setError("AIとの通信中にエラーが発生しました。時間をおいて再度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfcf8] text-stone-800 font-serif selection:bg-orange-100">
      {/* Header */}
      <header className="max-w-4xl mx-auto pt-12 pb-8 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold text-stone-900 mb-4 tracking-tight">
            旬の味覚ナビ
          </h1>
          <p className="text-lg text-stone-600 italic">
            〜 四季折々の「美味しい」をAIが見つけます 〜
          </p>
        </motion.div>
      </header>

      <main className="max-w-4xl mx-auto px-6 pb-24">
        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-stone-100 p-1 rounded-2xl flex gap-1">
            <button
              onClick={() => { setActiveTab('browse'); setResult(null); setError(null); }}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2",
                activeTab === 'browse' ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-700"
              )}
            >
              <Calendar className="w-4 h-4" />
              日付から探す
            </button>
            <button
              onClick={() => { setActiveTab('search'); setResult(null); setError(null); }}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2",
                activeTab === 'search' ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-700"
              )}
            >
              <Tag className="w-4 h-4" />
              食材名から探す
            </button>
          </div>
        </div>

        {/* Controls Card */}
        <section className="bg-white rounded-[32px] shadow-sm border border-stone-100 p-8 md:p-10 mb-12">
          <AnimatePresence mode="wait">
            {activeTab === 'browse' ? (
              <motion.div
                key="browse"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Date Picker */}
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-stone-500">
                      <Calendar className="w-4 h-4" />
                      日付を選択
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full p-4 bg-stone-50 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none transition-all text-lg font-sans"
                    />
                  </div>

                  {/* Category Selection */}
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-stone-500">
                      <UtensilsCrossed className="w-4 h-4" />
                      ジャンルを選択
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setCategory(cat.id)}
                          className={cn(
                            "flex items-center justify-center gap-2 p-3 rounded-2xl border transition-all duration-200",
                            category === cat.id
                              ? cn(cat.color, "ring-2 ring-offset-1 ring-current")
                              : "bg-white border-stone-200 text-stone-600 hover:border-stone-300 hover:bg-stone-50"
                          )}
                        >
                          <cat.icon className="w-5 h-5" />
                          <span className="font-medium">{cat.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={fetchSeasonalFood}
                  disabled={loading}
                  className="w-full py-5 bg-stone-900 text-white rounded-2xl font-bold text-xl flex items-center justify-center gap-3 hover:bg-stone-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-stone-200"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>AIが旬を探しています...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-6 h-6" />
                      <span>旬の食材をチェックする</span>
                    </>
                  )}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="search"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-8"
              >
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-stone-500">
                    <Sparkles className="w-4 h-4" />
                    食材名を入力
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={foodName}
                      onChange={(e) => setFoodName(e.target.value)}
                      placeholder="例：さんま、たけのこ、白桃..."
                      onKeyDown={(e) => e.key === 'Enter' && searchFoodSeason()}
                      className="w-full p-5 pl-14 bg-stone-50 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none transition-all text-xl font-sans"
                    />
                    <Tag className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-stone-400" />
                  </div>
                </div>

                <button
                  onClick={searchFoodSeason}
                  disabled={loading || !foodName.trim()}
                  className="w-full py-5 bg-stone-900 text-white rounded-2xl font-bold text-xl flex items-center justify-center gap-3 hover:bg-stone-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-stone-200"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>AIが調査中...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-6 h-6" />
                      <span>旬の時期を調べる</span>
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Results Area */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-6 bg-red-50 border border-red-100 rounded-3xl flex items-start gap-4 text-red-800"
            >
              <Info className="w-6 h-6 shrink-0 mt-1" />
              <p>{error}</p>
            </motion.div>
          )}

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-[40px] shadow-xl shadow-stone-100/50 border border-stone-100 overflow-hidden"
            >
              <div className="bg-stone-900 p-8 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-stone-400 text-sm uppercase tracking-[0.2em] font-sans font-bold">
                    AI Analysis
                  </span>
                  <span className="text-stone-400 text-sm font-sans">
                    {activeTab === 'browse' 
                      ? new Date(date).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })
                      : foodName
                    }
                  </span>
                </div>
                <h2 className="text-3xl font-bold">
                  {activeTab === 'browse' ? `${category}の旬の味覚` : `「${foodName}」の旬情報`}
                </h2>
              </div>
              
              <div className="p-8 md:p-12 prose prose-stone max-w-none prose-headings:font-bold prose-headings:text-stone-900 prose-p:text-stone-700 prose-li:text-stone-700">
                <div className="markdown-body">
                  <Markdown>{result}</Markdown>
                </div>
              </div>

              <div className="p-8 bg-stone-50 border-t border-stone-100 flex items-center justify-center">
                <p className="text-stone-400 text-sm italic">
                  ※ 旬の時期は地域や気候によって多少前後することがあります。
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-12 border-t border-stone-100 text-center">
        <p className="text-stone-400 text-sm font-sans">
          &copy; {new Date().getFullYear()} 旬の味覚ナビ
        </p>
      </footer>

      {/* Background Decorative Elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden opacity-20">
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-orange-100 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-emerald-100 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
