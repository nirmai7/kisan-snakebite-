import { useState } from "react";
import { REGIONAL_SNAKES, GENERAL_FIRST_AID_GUIDELINE, SnakeSpecies } from "../data";
import { AlertTriangle, BookOpen, Search, Check, Heart, X, HelpCircle, Activity } from "lucide-react";

export default function FirstAidReference() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<"All" | "Venomous" | "Non-Venomous">("All");
  const [selectedSnake, setSelectedSnake] = useState<SnakeSpecies>(REGIONAL_SNAKES[0]);

  const filteredSnakes = REGIONAL_SNAKES.filter(snake => {
    const matchesSearch = snake.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          snake.scientificName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          snake.symptoms.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (selectedType === "All") return matchesSearch;
    return matchesSearch && snake.type === selectedType;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="first-aid-reference-section">
      {/* Search / Directory list left */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <div className="bg-white rounded-[2rem] p-6 border-2 border-slate-200 shadow-sm">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            <input
              id="snake-directory-search"
              type="text"
              placeholder="Search snake or symptom..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-3 rounded-2xl border-2 border-slate-200 focus:outline-none focus:border-slate-800 text-xs bg-slate-50 text-slate-800 font-semibold"
            />
          </div>

          <div className="flex gap-2 mt-4">
            {(["All", "Venomous", "Non-Venomous"] as const).map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-black uppercase tracking-tight border-2 transition-all ${
                  selectedType === type
                    ? "bg-slate-950 border-slate-950 text-white shadow-sm"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200/60"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Directory List Container */}
        <div className="flex flex-col gap-2 max-h-[350px] overflow-y-auto pr-1">
          {filteredSnakes.map(snake => {
            const isSelected = selectedSnake.name === snake.name;
            const isVenomous = snake.type === "Venomous";
            
            return (
              <button
                key={snake.name}
                onClick={() => setSelectedSnake(snake)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all duration-200 ${
                  isSelected
                    ? "bg-slate-900 border-slate-900 text-white shadow-md active:scale-95"
                    : "bg-white hover:bg-slate-50 border-slate-200/70 text-slate-800"
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-xs font-sans">{snake.name}</h4>
                    <p className={`text-[10px] italic font-mono mt-0.5 ${isSelected ? "text-slate-400" : "text-slate-500"}`}>
                      {snake.scientificName}
                    </p>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    isVenomous 
                      ? isSelected 
                        ? "bg-red-950 text-red-200 border border-red-800" 
                        : "bg-red-50 text-red-700 border border-red-100"
                      : isSelected
                        ? "bg-emerald-950 text-emerald-200 border border-emerald-800"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                  }`}>
                    {snake.type}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Visual Snake Card Details */}
      <div className="lg:col-span-8 flex flex-col gap-4">
        {selectedSnake && (
          <div className="bg-white rounded-[2.5rem] p-8 border-2 border-slate-200 relative overflow-hidden shadow-sm">
            {/* Header info */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-start border-b pb-5 gap-4">
              <div>
                <span className={`text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-full border ${
                  selectedSnake.type === "Venomous"
                    ? "bg-red-50 text-red-700 border-red-100"
                    : "bg-emerald-50 text-emerald-700 border-emerald-100"
                }`}>
                  {selectedSnake.type} • {selectedSnake.toxinType ? `${selectedSnake.toxinType} venom` : "Non-Toxic"}
                </span>

                <h3 className="text-xl font-black font-sans text-slate-900 mt-3">{selectedSnake.name}</h3>
                <p className="text-xs text-slate-500 italic mt-0.5 font-mono">{selectedSnake.scientificName}</p>
              </div>

              <div className="flex flex-col items-start md:items-end gap-1 shrink-0">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Severity Risk</span>
                <span className={`text-xs font-black px-3.5 py-1 rounded-xl uppercase tracking-wider ${
                  selectedSnake.dangerLevel === "High"
                    ? "bg-red-600 text-white"
                    : selectedSnake.dangerLevel === "Medium"
                      ? "bg-amber-500 text-white"
                      : "bg-emerald-500 text-white"
                }`}>
                  {selectedSnake.dangerLevel} Danger
                </span>
              </div>
            </div>

            {/* Quick descriptive blurb */}
            <p className="text-xs text-slate-600 mt-4 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-500/10">
              <span className="font-bold text-slate-800">Behavior & Description: </span>
              {selectedSnake.description}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
              {/* Habitat and Habits */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/50">
                <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Agricultural Habitat</h5>
                <p className="text-xs text-slate-800 font-medium font-sans mt-1 leading-relaxed">{selectedSnake.habitat}</p>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/50">
                <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Peak Active Hours</h5>
                <p className="text-xs text-slate-800 font-medium font-sans mt-1 leading-relaxed">{selectedSnake.activeTime}</p>
              </div>
            </div>

            {/* Snake key symptoms checklist */}
            <div className="mt-5">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Activity className="w-4 h-4 text-slate-700" />
                Symptoms To Monitor (Diagnostic Checklist)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {selectedSnake.symptoms.map(symp => (
                  <div key={symp} className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-200/30 text-xs">
                    <span className="p-1 bg-slate-200 text-slate-700 rounded-lg text-[9px] font-bold shrink-0">✓</span>
                    <span className="text-slate-700 mt-0.5 leading-snug">{symp}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Crucial DO / DON'T Emergency Split card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6 pt-5 border-t-2 border-slate-100">
              {/* DO Step-by-Step list */}
              <div className="bg-emerald-50 border-2 border-emerald-150 rounded-[2rem] p-6 shadow-sm">
                <h4 className="text-emerald-900 font-black text-xs uppercase tracking-wider flex items-center gap-2 mb-4">
                  <span className="bg-emerald-700 text-white rounded-full text-[9px] font-black inline-flex items-center justify-center w-5 h-5">✓</span>
                  Crucial First Aid DOs
                </h4>
                <ul className="space-y-3">
                  {selectedSnake.firstAidDo.map((doStep, index) => (
                    <li key={index} className="text-slate-700 text-xs flex gap-2 leading-relaxed font-medium">
                      <span className="font-mono text-emerald-700 font-bold shrink-0">{index + 1}.</span>
                      <span>{doStep}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* DONT Critical Warning list */}
              <div className="bg-red-50 border-2 border-red-150 rounded-[2rem] p-6 shadow-sm">
                <h4 className="text-red-900 font-black text-xs uppercase tracking-wider flex items-center gap-2 mb-4">
                  <span className="bg-red-600 text-white rounded-full text-[9px] font-black inline-flex items-center justify-center w-5 h-5">✕</span>
                  Fatal Mistakes (DONTs)
                </h4>
                <ul className="space-y-3">
                  {selectedSnake.firstAidDont.map((dontStep, index) => (
                    <li key={index} className="text-slate-700 text-xs flex gap-2 leading-relaxed font-bold">
                      <span className="font-mono text-red-700 font-black shrink-0">✕</span>
                      <span>{dontStep}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
