
import React from 'react';
import { AnalysisResult, RiskLevel } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface Props {
  result: AnalysisResult;
  onReset: () => void;
}

const AnalysisDisplay: React.FC<Props> = ({ result, onReset }) => {
  const getColor = (score: number) => {
    if (score >= 80) return '#10b981'; // Emerald
    if (score >= 60) return '#f59e0b'; // Amber
    if (score >= 40) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  const getRiskBadge = (risk: RiskLevel) => {
    switch (risk) {
      case RiskLevel.SAFE:
        return <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-xs font-bold">SAFE</span>;
      case RiskLevel.MODERATE:
        return <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-xs font-bold">MODERATE</span>;
      case RiskLevel.HARMFUL:
        return <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-xs font-bold">HARMFUL</span>;
    }
  };

  // Simple chart data for visual score
  const chartData = [
    { value: result.score },
    { value: 100 - result.score }
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
      <button 
        onClick={onReset}
        className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
      >
        <i className="fa-solid fa-arrow-left"></i> Analyze another product
      </button>

      {/* Header Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center">
        <div className="relative w-40 h-40 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                startAngle={90}
                endAngle={450}
                dataKey="value"
                stroke="none"
              >
                <Cell fill={getColor(result.score)} />
                <Cell fill="#f1f5f9" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold" style={{ color: getColor(result.score) }}>{result.score}</span>
            <span className="text-[10px] uppercase font-bold text-slate-400">Score</span>
          </div>
        </div>

        <div className="flex-grow text-center md:text-left space-y-2">
          <h2 className="text-2xl font-bold text-slate-800">
            {result.productName || "Product Analysis"}
          </h2>
          <div className="inline-block px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wide" 
               style={{ backgroundColor: `${getColor(result.score)}20`, color: getColor(result.score) }}>
            Verdict: {result.verdict}
          </div>
          <p className="text-slate-600 leading-relaxed">
            {result.summary}
          </p>
        </div>
      </div>

      {/* Indian Context Highlight */}
      {result.detectedIndianSpecifics && result.detectedIndianSpecifics.length > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg">
          <div className="flex items-center gap-2 text-amber-800 font-bold mb-1">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <h3>Indian Health Callouts</h3>
          </div>
          <ul className="text-sm text-amber-800 list-disc list-inside">
            {result.detectedIndianSpecifics.map((spec, i) => (
              <li key={i}>{spec}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Ingredient Breakdown */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
          <h3 className="font-bold text-slate-700">Ingredient Breakdown</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {result.ingredients.map((ing, i) => (
            <div key={i} className="p-6 hover:bg-slate-50 transition-colors">
              <div className="flex justify-between items-start gap-4 mb-2">
                <h4 className="font-semibold text-slate-800">{ing.name}</h4>
                {getRiskBadge(ing.risk)}
              </div>
              <p className="text-sm text-slate-600 mb-3">{ing.explanation}</p>
              {ing.concerns && ing.concerns.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {ing.concerns.map((con, j) => (
                    <span key={j} className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full uppercase font-medium">
                      {con}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-100 p-6 rounded-2xl text-center space-y-4">
        <h3 className="font-bold text-slate-700">Why does this score matter?</h3>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          High consumption of harmful additives and processed flours is linked to lifestyle diseases like Diabetes and Heart Disease, which are on the rise in India. We help you skip the guesswork.
        </p>
      </div>
    </div>
  );
};

export default AnalysisDisplay;
