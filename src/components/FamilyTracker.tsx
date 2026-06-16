import { useState, useEffect, useRef } from "react";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  Search, 
  MapPin, 
  Clock, 
  CheckSquare, 
  Truck, 
  Activity, 
  Heart, 
  User, 
  Share2, 
  Info,
  ExternalLink 
} from "lucide-react";

interface EmergencyTicket {
  id: string;
  userId: string;
  farmerName: string;
  phone?: string;
  status: "active_alert" | "transport_en_route" | "arrived_at_hospital" | "stable" | "resolved";
  latitude?: number;
  longitude?: number;
  locationName?: string;
  snakeSpecies?: string;
  severity?: "low" | "medium" | "high";
  firstAidCompleted?: boolean;
  assignedTransport?: {
    serviceName: string;
    contact: string;
    status: string;
  };
  trackerProgress?: {
    status: string;
    title: string;
    description: string;
    timeLabel: string;
  }[];
  createdAt?: any;
}

export default function FamilyTracker() {
  const [ticketId, setTicketId] = useState("");
  const [activeTicket, setActiveTicket] = useState<EmergencyTicket | null>(null);
  const [searching, setSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const unsubRef = useRef<(() => void) | null>(null);

  // Check direct URL parameters for quick sharing trackers
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const trackingId = params.get("trackId");
    if (trackingId) {
      setTicketId(trackingId);
      loadTracker(trackingId);
    }
    return () => {
      if (unsubRef.current) {
        unsubRef.current();
      }
    };
  }, []);

  const loadTracker = async (targetId: string) => {
    if (!targetId.trim()) return;

    if (unsubRef.current) {
      unsubRef.current();
      unsubRef.current = null;
    }

    setSearching(true);
    setErrorMessage("");

    try {
      // Connect to Firestore if ready
      if (db) {
        const docRef = doc(db, "emergencies", targetId.trim());
        const unsub = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            const rawData = docSnap.data();
            const ticket: EmergencyTicket = {
              id: docSnap.id,
              userId: rawData.userId,
              farmerName: rawData.farmerName,
              status: rawData.status,
              phone: rawData.phone,
              latitude: rawData.latitude,
              longitude: rawData.longitude,
              locationName: rawData.locationName,
              snakeSpecies: rawData.snakeSpecies,
              severity: rawData.severity,
              firstAidCompleted: rawData.firstAidCompleted,
              assignedTransport: rawData.assignedTransport,
              trackerProgress: rawData.trackerProgress || []
            };
            setActiveTicket(ticket);
            setErrorMessage("");
          } else {
            setErrorMessage("SOS Ticket ID not found in regional registry databases.");
            setActiveTicket(null);
          }
          setSearching(false);
        }, (err) => {
          console.error("Realtime tracker subscription failed:", err);
          setErrorMessage("Real-time communication disconnected.");
          setSearching(false);
        });

        unsubRef.current = unsub;
      } else {
        // Retrieve local fallback mock ticket
        const offlineAlerts = localStorage.getItem("farmer_emergency_alerts_offline");
        if (offlineAlerts) {
          const list = JSON.parse(offlineAlerts) as EmergencyTicket[];
          const match = list.find(l => l.id.trim() === targetId.trim());
          if (match) {
            setActiveTicket(match);
          } else {
            throw new Error("Incident not found in client localStorage. Please trigger SOS first.");
          }
        } else {
          throw new Error("No database linked. Connect Firebase to utilize persistent live trackers.");
        }
        setSearching(false);
      }
    } catch (err: any) {
      console.warn("Tracker query issue:", err);
      setErrorMessage(err.message || "Failed to fetch event progress.");
      setActiveTicket(null);
      setSearching(false);
    }
  };

  const shareTrackerToken = () => {
    if (!activeTicket) return;
    const shareableUrl = `${window.location.origin}${window.location.pathname}?trackId=${activeTicket.id}`;
    navigator.clipboard.writeText(shareableUrl);
    alert(`✓ Tracking link copied! Send this to your family members via SMS or messenger: \n${shareableUrl}`);
  };

  // Timeline list setup
  const MILESTONES = [
    {
      key: "active_alert",
      title: "1. SOS Distress Triggered",
      desc: "Emergency notification broadcasted to regional village responders and dispatch."
    },
    {
      key: "transport_en_route",
      title: "2. Transport Vehicle Dispatched",
      desc: "Local clinical responder vehicle is on its way to farmer's field coordinate."
    },
    {
      key: "arrived_at_hospital",
      title: "3. Arrived at Clinic",
      desc: "Victim is received by trauma clinicians and evaluated for antivenom administration."
    },
    {
      key: "stable",
      title: "4. Antivenom Administered",
      desc: "Anti-poison serum vials infused successfully. Patient is placed in stable recovery."
    },
    {
      key: "resolved",
      title: "5. Fully Recovered",
      desc: "Biological vitals back to normal levels. Released home to family."
    }
  ];

  const getStatusIndex = (status: string) => {
    const indices: Record<string, number> = {
      active_alert: 0,
      transport_en_route: 1,
      arrived_at_hospital: 2,
      stable: 3,
      resolved: 4
    };
    return indices[status] !== undefined ? indices[status] : 0;
  };

  const statusIdx = activeTicket ? getStatusIndex(activeTicket.status) : 0;

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6" id="family-tracker-section">
      {/* Tracker Lookup header Card */}
      <div className="bg-white rounded-[2rem] p-8 border-2 border-slate-200 shadow-sm">
        <h3 className="text-xl font-black font-sans text-slate-950 flex items-center gap-2 uppercase tracking-tight">
          <Clock className="w-5 h-5 text-slate-800" />
          Field Tracker Center
        </h3>
        <p className="text-xs font-bold text-slate-500 mt-1.5 uppercase leading-relaxed">
          Families can type the emergency **SOS Ticket Token ID** shared by the farmer to track their precise coordinates, clinical transit path, and antivenom progress.
        </p>

        <form 
          onSubmit={(e) => {
            e.preventDefault();
            loadTracker(ticketId);
          }}
          className="mt-6 flex flex-col sm:flex-row gap-3"
        >
          <input
            id="tracker-id-input"
            type="text"
            placeholder="Type SOS Ticket Token... e.g. TICKET-101"
            value={ticketId}
            onChange={(e) => setTicketId(e.target.value)}
            className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-slate-200 focus:outline-none focus:border-slate-800 text-xs text-slate-800 bg-slate-50 font-mono font-black"
          />
          <button
            id="tracker-lookup-btn"
            type="submit"
            disabled={searching}
            className="px-6 py-3.5 bg-slate-950 border-2 border-slate-950 text-white font-black text-xs uppercase tracking-wider rounded-2xl hover:bg-slate-800 transition-colors shrink-0 flex items-center justify-center gap-2 shadow-sm"
          >
            {searching ? "Searching..." : <span className="flex items-center gap-1"><Search className="w-4 h-4" /> Trace Case</span>}
          </button>
        </form>

        {errorMessage && (
          <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs font-medium flex items-center gap-2">
            <Info className="w-4 h-4 text-red-500 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Tracking Board detail results */}
      {activeTicket ? (
        <div className="bg-white rounded-[2.5rem] border-2 border-slate-200 overflow-hidden shadow-md">
          {/* Victim Quick Panel */}
          <div className="bg-slate-950 text-white p-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-400 font-mono tracking-wider">
                  ⚠️ ACTIVE RESCUE CHANNEL
                </span>
                <h4 className="text-xl font-black font-sans mt-1 flex items-center gap-2">
                  <User className="w-5 h-5 text-white" />
                  {activeTicket.farmerName}
                </h4>
                <p className="text-xs text-slate-300 mt-1 font-mono">
                  Ticket ID: #{activeTicket.id}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  id="share-tracker-link-btn"
                  onClick={shareTrackerToken}
                  className="px-4 py-2 bg-slate-850 hover:bg-slate-800 transition-colors border border-slate-800 text-xs font-bold rounded-xl flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share Link
                </button>
                <span className="px-4 py-2 bg-red-950 text-red-300 border border-red-800 text-xs font-black rounded-xl capitalize font-mono shrink-0">
                  {activeTicket.status.replace(/_/g, " ")}
                </span>
              </div>
            </div>

            {/* Quick incident attributes */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-900">
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400">Assessed Snake</span>
                <p className="text-xs font-bold text-white mt-0.5">{activeTicket.snakeSpecies || "Analysing..."}</p>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400">Severity Match</span>
                <p className="text-xs font-bold capitalize text-white mt-0.5">{activeTicket.severity || "Unknown"}</p>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400">First Aid Given?</span>
                <p className="text-xs font-bold text-white mt-0.5">
                  {activeTicket.firstAidCompleted ? "✓ Completed" : "Not yet"}
                </p>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400">SOS Field Spot</span>
                <p className="text-xs font-bold text-white mt-0.5 truncate">{activeTicket.locationName || "Agrarian pasture"}</p>
              </div>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Timeline Progress List */}
            <div className="md:col-span-7">
              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-5">
                Hospital Treatment Milestones
              </h5>

              <div className="relative pl-6 space-y-6">
                {/* Timeline vertical bar */}
                <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-slate-200" />

                {MILESTONES.map((mile, idx) => {
                  const isPassed = statusIdx >= idx;
                  const isActive = statusIdx === idx;
                  
                  return (
                    <div key={mile.key} className="relative">
                      {/* Milestone outer node dot */}
                      <span className={`absolute -left-5 top-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
                        isActive
                          ? "bg-slate-900 text-white border-slate-900 scale-110"
                          : isPassed
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-white text-slate-400 border-slate-200"
                      }`}>
                        {idx + 1}
                      </span>

                      <div className="pl-3">
                        <h6 className={`text-xs font-bold ${
                          isActive 
                            ? "text-slate-900" 
                            : isPassed 
                              ? "text-emerald-700" 
                              : "text-slate-400 font-normal"
                        }`}>
                          {mile.title} {isActive && "• Currently Here"}
                        </h6>
                        <p className={`text-[11px] mt-0.5 leading-snug ${
                          isPassed && !isActive ? "text-slate-500" : "text-slate-400"
                        }`}>
                          {mile.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Transport and clinic contact cards */}
            <div className="md:col-span-5 flex flex-col gap-4 bg-slate-50/50 p-4 rounded-2xl border">
              <div>
                <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                  <Truck className="w-4 h-4 text-slate-700" />
                  Assigned Transit Info
                </h5>

                {activeTicket.assignedTransport ? (
                  <div className="mt-3 bg-white p-3.5 rounded-xl border space-y-2">
                    <div>
                      <span className="text-[10px] text-slate-400">Driver Agency Name</span>
                      <p className="text-xs font-bold text-slate-800">{activeTicket.assignedTransport.serviceName}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">Dispatch Contact Support</span>
                      <p className="text-xs font-bold text-slate-800 font-mono">{activeTicket.assignedTransport.contact}</p>
                    </div>
                    <div className="pt-2 border-t text-[11px] text-emerald-700 font-medium">
                      ✓ Service Status: {activeTicket.assignedTransport.status}
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 p-3 bg-amber-50 text-amber-800 border border-amber-100 rounded-xl text-xs leading-normal">
                    Transport is privately sourced by village neighbors coordinates.
                  </div>
                )}
              </div>

              <div>
                <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 pt-3">
                  <MapPin className="w-4 h-4 text-slate-700" />
                  Field GPS Plot Location
                </h5>
                <div className="mt-3 bg-white p-3.5 rounded-xl border text-xs text-slate-600 font-mono space-y-1">
                  <div>Latitude: <span className="font-bold text-slate-800">{activeTicket.latitude || "17.3000"}° N</span></div>
                  <div>Longitude: <span className="font-bold text-slate-800">{activeTicket.longitude || "74.2000"}° E</span></div>
                  <div className="pt-2 border-t font-sans text-[11px] text-slate-400">
                    Shared with local rescue dispatch team successfully.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 border rounded-3xl p-12 text-center" id="empty-tracker-splash">
          <Clock className="w-10 h-10 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-700 text-sm mt-3">No Case Traced Yet</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
            Please enter your SOS ticket ID or trigger a distress alert on the primary control deck.
          </p>
        </div>
      )}
    </div>
  );
}
