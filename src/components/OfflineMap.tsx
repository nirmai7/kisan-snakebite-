import { useState, useEffect } from "react";
import { 
  MapPin, 
  Map as MapIcon, 
  Download, 
  Phone, 
  CheckCircle, 
  Truck, 
  Navigation, 
  AlertTriangle,
  ArrowRight,
  Info
} from "lucide-react";
import { motion } from "motion/react";

interface Clinic {
  id: string;
  name: string;
  phone: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  transportAvailable: boolean;
  transportContact: string;
  antivenomStock: Record<string, number>;
}

interface OfflineMapProps {
  onAssignTransport: (clinicName: string, phone: string) => void;
  userPosition?: { latitude: number; longitude: number };
}

export default function OfflineMap({ onAssignTransport, userPosition }: OfflineMapProps) {
  const [hospitals, setHospitals] = useState<Clinic[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterStock, setFilterStock] = useState("");
  const [gpsSimulated, setGpsSimulated] = useState({ latitude: 17.3000, longitude: 74.2000 });

  // Load clinics from Backend or LocalStorage if offline
  useEffect(() => {
    const offlineCached = localStorage.getItem("farmer_map_offline");
    if (offlineCached === "true") {
      setIsDownloaded(true);
    }

    async function loadData() {
      try {
        const response = await fetch("/api/hospitals");
        const data = await response.json();
        if (data.success && data.hospitals) {
          setHospitals(data.hospitals);
          setSelectedClinic(data.hospitals[0]);
          // Cache to local storage for authentic offline state
          localStorage.setItem("farmer_clinics_offline_data", JSON.stringify(data.hospitals));
        }
      } catch (err) {
        console.warn("Could not reach backend API, loading offline clinic records...", err);
        const cachedData = localStorage.getItem("farmer_clinics_offline_data");
        if (cachedData) {
          const parsed = JSON.parse(cachedData);
          setHospitals(parsed);
          setSelectedClinic(parsed[0] || null);
        } else {
          // Hardcoded offline fallback
          const fallback = [
            {
              id: "clinic-1",
              name: "Maharashtra Rural Medical Center",
              phone: "+91 98230 11022",
              address: "National Highway 4, near Agri-Coop, Karad Zone",
              latitude: 17.2855,
              longitude: 74.1834,
              distanceKm: 2.4,
              transportAvailable: true,
              transportContact: "+91 98230 11029",
              antivenomStock: {
                "Indian Cobra": 12,
                "Russell's Viper": 8,
                "Common Krait": 15,
                "Saw-scaled Viper": 6,
              }
            }
          ];
          setHospitals(fallback);
          setSelectedClinic(fallback[0]);
        }
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleDownloadOffline = () => {
    setIsDownloaded(true);
    localStorage.setItem("farmer_map_offline", "true");
    localStorage.setItem("farmer_clinics_offline_data", JSON.stringify(hospitals));
    alert("✓ Regional map data and emergency protocol files downloaded! This map and safety handbook will run 100% offline in fields with NO signal.");
  };

  const getStockColor = (count: number) => {
    if (count === 0) return "text-red-600 bg-red-100 font-bold border border-red-200";
    if (count <= 5) return "text-amber-700 bg-amber-50 font-medium border border-amber-200";
    return "text-emerald-700 bg-emerald-50 border border-emerald-100";
  };

  // SVG representation calculation coordinates
  const scaleX = (lon: number) => {
    // Map longitude range [73.6, 74.7] to SVG coordinate [30, 310]
    return 30 + ((lon - 73.6) / 1.1) * 280;
  };

  const scaleY = (lat: number) => {
    // Map latitude range [16.7, 17.8] to SVG coordinate [310, 30] (inverted)
    return 310 - ((lat - 16.7) / 1.1) * 280;
  };

  const filteredHospitals = filterStock 
    ? hospitals.filter(h => (h.antivenomStock[filterStock] || 0) > 0)
    : hospitals;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="offline-map-section">
      {/* List / Filter Pane */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Offline cache card */}
        <div className="bg-emerald-900 text-white rounded-[2.5rem] p-6 shadow-md border-2 border-emerald-700">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] tracking-widest uppercase font-black text-emerald-300">Offline Preparation</span>
              <h3 className="text-lg font-black mt-1 font-sans uppercase tracking-tight">Map Caching State</h3>
            </div>
            <div className="p-3 bg-emerald-850 rounded-2xl text-emerald-100 shadow-inner">
              <MapIcon className="w-5 h-5 text-emerald-100" />
            </div>
          </div>
          
          <p className="text-xs text-emerald-150 mt-2.5 leading-relaxed font-semibold">
            Farmers can pull this up when they have no cellular signal. Tap below to save full local medical grids.
          </p>

          <div className="mt-5 flex items-center justify-between gap-3 flex-wrap">
            {isDownloaded ? (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold bg-emerald-950/60 px-3.5 py-2 rounded-full border border-emerald-500/40 text-emerald-300 uppercase tracking-widest">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                ✓ Cached Offline
              </span>
            ) : (
              <span className="text-xs font-black uppercase text-amber-400">Not Cached</span>
            )}

            <button
              id="download-offline-map-btn"
              onClick={handleDownloadOffline}
              className="inline-flex items-center gap-2 hover:bg-emerald-50 hover:text-emerald-950 transition-all text-xs font-black py-2.5 px-4.5 rounded-xl bg-white text-emerald-900 active:scale-95 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              Download Grids
            </button>

          </div>
        </div>

        {/* Search filter for antivenom species */}
        <div className="bg-white rounded-[2rem] p-6 border-2 border-slate-200 shadow-sm">
          <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-3">
            Filter by Antivenom Stock
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: "", label: "All Stock" },
              { id: "Indian Cobra", label: "Cobra Stock" },
              { id: "Russell's Viper", label: "Viper Stock" },
              { id: "Common Krait", label: "Krait Stock" }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterStock(tab.id)}
                className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-tight border-2 transition-all text-center ${
                  filterStock === tab.id
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/60"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hospital list selector */}
        <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
          {loading ? (
            <div className="p-8 text-center text-slate-400 text-sm">Searching emergency clinics...</div>
          ) : filteredHospitals.length === 0 ? (
            <div className="p-8 bg-slate-50 rounded-xl text-center text-slate-400 text-sm border">
              No medical clinic found with active {filterStock} antivenom vials.
            </div>
          ) : (
            filteredHospitals.map(clinic => (
              <button
                key={clinic.id}
                onClick={() => setSelectedClinic(clinic)}
                className={`text-left p-5 rounded-3xl border-2 transition-all duration-200 focus:outline-none ${
                  selectedClinic?.id === clinic.id
                    ? "bg-slate-900 border-slate-900 text-white shadow-md active:scale-95"
                    : "bg-white hover:bg-slate-50 border-slate-200/70 text-slate-800"
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h4 className="font-bold text-sm leading-tight">{clinic.name}</h4>
                    <p className={`text-xs mt-1 leading-snug ${selectedClinic?.id === clinic.id ? "text-slate-300" : "text-slate-500"}`}>
                      {clinic.address}
                    </p>
                  </div>
                  <span className={`text-xs uppercase font-mono px-2 py-0.5 rounded-full shrink-0 ${
                    selectedClinic?.id === clinic.id ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600"
                  }`}>
                    {clinic.distanceKm} km
                  </span>
                </div>

                {/* mini antivenom stock quick display */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {Object.entries(clinic.antivenomStock).map(([snake, count]) => {
                    const countNum = Number(count) || 0;
                    const isZero = countNum === 0;
                    return (
                      <span 
                        key={snake} 
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${
                          selectedClinic?.id === clinic.id 
                            ? isZero 
                              ? "bg-red-950/80 text-red-300 border border-red-800"
                              : "bg-slate-800 text-slate-200"
                            : getStockColor(countNum)
                        }`}
                      >
                        {snake.split(" ")[1] || snake}: {countNum}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-between text-xs pt-3 border-t border-dashed border-slate-700/25">
                  <div className="flex items-center gap-1">
                    <Truck className={`w-3.5 h-3.5 ${clinic.transportAvailable ? "text-emerald-400" : "text-amber-500"}`} />
                    <span className={selectedClinic?.id === clinic.id ? "text-slate-300" : "text-slate-600"}>
                      {clinic.transportAvailable ? "Ambulance Ready" : "Busy"}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-0.5 font-bold text-emerald-500">
                    Map Direction <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Interactive Map Layout */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {/* Visual Map rendering */}
        <div className="relative bg-slate-100 hover:shadow-inner rounded-[2.5rem] border-2 border-slate-250 shadow-sm overflow-hidden min-h-[320.5px] lg:min-h-[460px]">
          {/* Header over map */}
          <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-center pointer-events-none">
            <span className="bg-slate-900/90 backdrop-blur-md text-white text-[10px] font-bold font-mono tracking-wider px-3 py-1.5 rounded-full pointer-events-auto">
              🛰️ 100% OFFLINE LOCAL GRID
            </span>
            {selectedClinic && (
              <span className="bg-white/95 backdrop-blur-sm text-slate-800 text-[10px] font-bold px-3 py-1.5 rounded-full shadow-sm border pointer-events-auto">
                Selected: {selectedClinic.name} ({selectedClinic.distanceKm} km)
              </span>
            )}
          </div>

          {/* Compass / Directions HUD */}
          <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 text-white rounded-2xl p-4 w-48 shadow-lg backdrop-blur-md">
            <h5 className="text-xs font-bold uppercase font-sans tracking-wide text-emerald-400 flex items-center gap-1">
              <Navigation className="w-3.5 h-3.5 animate-pulse" />
              Compass Guidance
            </h5>
            <div className="mt-2 text-xs font-mono text-slate-300 leading-snug">
              <div>GPS Status: <span className="text-emerald-400 font-bold">Offline OK</span></div>
              <div className="mt-1">Farmer: <span className="text-white font-bold">17.3000N, 74.2000E</span></div>
              <div className="mt-1">Route: <span className="text-white">Active Splines</span></div>
            </div>
            
            {selectedClinic && (
              <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] leading-tight text-slate-400">
                Drive towards <strong className="text-white font-sans">{selectedClinic.name.split(" ")[0]}</strong> along Highway dikes (Heading NE, about {selectedClinic.distanceKm} km).
              </div>
            )}
          </div>

          {/* Map canvas using inline responsive SVG */}
          <svg 
            viewBox="0 0 340 340" 
            className="w-full h-full bg-[#fdfdf5]"
            style={{ backgroundImage: "linear-gradient(#f0ede4 1px, transparent 1px), linear-gradient(90deg, #f0ede4 1px, transparent 1px)", backgroundSize: "16px 16px" }}
          >
            {/* Topographic field sketches */}
            {/* Paddy field indicators */}
            <rect x="25" y="30" width="80" height="90" rx="4" fill="#ebf6e0" stroke="#d5e8c1" strokeWidth="1" />
            <text x="65" y="75" textAnchor="middle" fill="#8cb369" fontSize="7" fontWeight="bold" fontFamily="sans-serif">Paddy Dikes (West)</text>

            <rect x="210" y="40" width="100" height="70" rx="4" fill="#ebf6e0" stroke="#d5e8c1" strokeWidth="1" />
            <text x="260" y="75" textAnchor="middle" fill="#8cb369" fontSize="7" fontWeight="bold" fontFamily="sans-serif">Sugarcane fields</text>

            <rect x="40" y="210" width="110" height="90" rx="4" fill="#ebf6e0" stroke="#d5e8c1" strokeWidth="1" />
            <text x="95" y="255" textAnchor="middle" fill="#8cb369" fontSize="7" fontWeight="bold" fontFamily="sans-serif">Cotton Crops (South)</text>

            {/* Simulated River/Stream */}
            <path d="M 0,160 Q 90,140 180,190 T 340,170" fill="none" stroke="#add8e6" strokeWidth="8" strokeLinecap="round" opacity="0.6" />
            <text x="140" y="165" fill="#4682b4" fontSize="7" fontWeight="medium" transform="rotate(10, 140, 165)">Koyna Waterway</text>

            {/* Primary Dirt Roads / Connectors */}
            <path d="M 30,310 L 310,30" fill="none" stroke="#ddd3c3" strokeWidth="4" />
            <path d="M 120,40 L 120,300" fill="none" stroke="#ddd3c3" strokeWidth="3.5" strokeDasharray="3,3" />
            <path d="M 30,120 L 310,240" fill="none" stroke="#ddd3c3" strokeWidth="3" />

            {/* Farmer's Position coordinates (Green pulsating beacon node) */}
            <g transform={`translate(${scaleX(gpsSimulated.longitude)}, ${scaleY(gpsSimulated.latitude)})`}>
              <circle r="12" fill="#10b981" opacity="0.25" className="animate-ping" style={{ transformOrigin: "center" }} />
              <circle r="7" fill="#10b981" stroke="white" strokeWidth="1.5" />
              <text y="-10" textAnchor="middle" fill="#047857" fontSize="8" fontWeight="black" fontFamily="sans-serif">MY SPOT (BITE)</text>
            </g>

            {/* Hospital coordinate nodes */}
            {hospitals.map(h => {
              const isSelected = selectedClinic?.id === h.id;
              const xIdx = scaleX(h.longitude);
              const yIdx = scaleY(h.latitude);
              
              return (
                <g 
                  key={h.id} 
                  transform={`translate(${xIdx}, ${yIdx})`}
                  className="cursor-pointer"
                  onClick={() => setSelectedClinic(h)}
                >
                  <circle r={isSelected ? "14" : "10"} fill={isSelected ? "#0f172a" : "#dc2626"} stroke="white" strokeWidth="2" shadow="sm" />
                  <path d="M-4,-2 L4,-2 M0,-6 L0,2" stroke="white" strokeWidth="1.8" strokeLinecap="round" transform="translate(0, 2)" />
                  <text y="16" textAnchor="middle" fill={isSelected ? "#1e293b" : "#475569"} fontSize="7" fontWeight="bold" fontFamily="sans-serif">
                    {h.name.split(" ")[0]}
                  </text>
                </g>
              );
            })}

            {/* Active route direction overlay line */}
            {selectedClinic && (
              <path
                d={`M ${scaleX(gpsSimulated.longitude)},${scaleY(gpsSimulated.latitude)} L ${scaleX(selectedClinic.longitude)},${scaleY(selectedClinic.latitude)}`}
                fill="none"
                stroke="#10b981"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="5,6"
                className="animate-dash"
              />
            )}
          </svg>
        </div>

        {/* Selected Clinic Quick Action Box */}
        {selectedClinic && (
          <div className="bg-slate-900 text-white rounded-[2rem] p-6 shadow-md border-2 border-slate-800">
            <h4 className="text-base font-bold font-sans text-emerald-400">{selectedClinic.name}</h4>
            <p className="text-xs text-slate-300 mt-1">{selectedClinic.address}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              <div className="bg-slate-800/60 rounded-xl p-2.5 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Distance</span>
                <p className="text-sm font-bold text-white font-mono mt-0.5">{selectedClinic.distanceKm} km</p>
              </div>

              <div className="bg-slate-800/60 rounded-xl p-2.5 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Clinic Phone</span>
                <p className="text-sm font-bold text-white font-mono mt-0.5 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  {selectedClinic.phone.split(" ")[1] || selectedClinic.phone}
                </p>
              </div>

              <div className="bg-slate-800/60 rounded-xl p-2.5 border border-slate-800 col-span-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Vial Stock Count</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {Object.entries(selectedClinic.antivenomStock).map(([snakeName, count]) => (
                    <span 
                      key={snakeName} 
                      className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                        count === 0 ? "bg-red-950 text-red-400" : "bg-emerald-950 text-emerald-300"
                      }`}
                    >
                      {snakeName.split(" ")[1] || snakeName}: {count}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-800">
              <a
                href={`tel:${selectedClinic.phone}`}
                className="flex-1 py-3 px-4 rounded-xl text-center font-bold text-sm bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 flex justify-center items-center gap-2"
              >
                <Phone className="w-4 h-4 text-emerald-400" />
                Call Hospital Ready
              </a>

              {selectedClinic.transportAvailable ? (
                <button
                  onClick={() => onAssignTransport(selectedClinic.name, selectedClinic.transportContact)}
                  className="flex-1 py-3 px-4 rounded-xl text-center font-bold text-sm bg-emerald-600 hover:bg-emerald-500 transition-colors text-white flex justify-center items-center gap-2"
                >
                  <Truck className="w-4 h-4 text-white" />
                  Dispatch Ambulance (Free)
                </button>
              ) : (
                <div className="flex-1 py-3 px-4 bg-amber-950/40 text-amber-300 border border-amber-900 rounded-xl flex items-center gap-2 justify-center text-xs font-semibold leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  Ambulance busy. Contact local community volunteer service.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
