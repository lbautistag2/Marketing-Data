
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";

interface InsightPanelProps {
  dataSummary: string;
}

export const InsightPanel: React.FC<InsightPanelProps> = ({ dataSummary }) => {
  const [insight, setInsight] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const generateInsight = async () => {
      setLoading(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `Actúa como un experto en marketing y publicidad en Colombia. Basado en este resumen de inversión publicitaria 2012-2016 y proyecciones 2017: "${dataSummary}", genera un análisis estratégico breve (3 puntos) para la gerencia sobre la reconstrucción de datos, la tendencia de medios tradicionales vs exteriores y qué esperar del primer semestre de 2017. Responde en español profesional.`,
        });
        setInsight(response.text || "No se pudo generar el análisis.");
      } catch (error) {
        console.error("AI Insight Error:", error);
        setInsight("Error al conectar con el motor de análisis estratégico.");
      } finally {
        setLoading(false);
      }
    };

    if (dataSummary) generateInsight();
  }, [dataSummary]);

  return (
    <div className="bg-indigo-900 text-white p-6 rounded-xl shadow-lg border border-indigo-800">
      <div className="flex items-center mb-4">
        <svg className="w-6 h-6 mr-2 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
        <h3 className="text-lg font-semibold">Análisis Estratégico AI (Experto en Marketing)</h3>
      </div>
      {loading ? (
        <div className="animate-pulse space-y-2">
          <div className="h-4 bg-indigo-800 rounded w-3/4"></div>
          <div className="h-4 bg-indigo-800 rounded"></div>
          <div className="h-4 bg-indigo-800 rounded w-5/6"></div>
        </div>
      ) : (
        <div className="text-indigo-100 text-sm leading-relaxed whitespace-pre-line">
          {insight}
        </div>
      )}
    </div>
  );
};
