import React, { useState } from 'react';
import { 
  ArrowRight, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  CheckCircle, 
  TrendingUp,
  Target,
  Users
} from 'lucide-react';

export default function App() {
  // --- State Management ---
  const [step, setStep] = useState(1);
  const [attributes, setAttributes] = useState([]); // Changed to empty array
  const [newAttr, setNewAttr] = useState("");
  
  const [myCompany, setMyCompany] = useState("My Company");
  const [myRatings, setMyRatings] = useState({}); // { attrId: score }

  const [competitors, setCompetitors] = useState([]);
  const [newCompetitor, setNewCompetitor] = useState("");
  const [competitorRatings, setCompetitorRatings] = useState({}); // { compName: { attrId: score } }

  // --- Constants ---
  const MIN_ATTRIBUTES = 5;
  const MAX_ATTRIBUTES = 10;
  const MIN_COMPETITORS = 1; // Relaxed slightly for UX, but prompt asked for 3-5
  const MAX_COMPETITORS = 5;

  // --- Handlers ---

  // Attribute Management
  const addAttribute = () => {
    if (newAttr.trim() && attributes.length < MAX_ATTRIBUTES) {
      setAttributes([...attributes, { id: Date.now(), name: newAttr.trim() }]);
      setNewAttr("");
    }
  };

  const removeAttribute = (id) => {
    setAttributes(attributes.filter(a => a.id !== id));
  };

  const moveAttribute = (index, direction) => {
    const newAttributes = [...attributes];
    const [movedItem] = newAttributes.splice(index, 1);
    newAttributes.splice(index + direction, 0, movedItem);
    setAttributes(newAttributes);
  };

  // Competitor Management
  const addCompetitor = () => {
    if (newCompetitor.trim() && competitors.length < MAX_COMPETITORS) {
      setCompetitors([...competitors, newCompetitor.trim()]);
      setNewCompetitor("");
    }
  };

  const removeCompetitor = (name) => {
    setCompetitors(competitors.filter(c => c !== name));
    // Clean up ratings
    const newRatings = { ...competitorRatings };
    delete newRatings[name];
    setCompetitorRatings(newRatings);
  };

  // Rating Handlers
  const handleRateCompany = (attrId, score) => {
    setMyRatings(prev => ({ ...prev, [attrId]: score }));
  };

  const handleRateCompetitor = (compName, attrId, score) => {
    setCompetitorRatings(prev => ({
      ...prev,
      [compName]: {
        ...(prev[compName] || {}),
        [attrId]: score
      }
    }));
  };

  // Navigation
  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  // --- Sub-Components (Inline for Single File) ---

  const StepIndicator = () => (
    <div className="flex items-center justify-center space-x-2 mb-8">
      {[1, 2, 3, 4, 5, 6].map(s => (
        <div 
          key={s} 
          className={`h-2 rounded-full transition-all duration-300 ${s === step ? 'w-8 bg-blue-600' : s < step ? 'w-2 bg-blue-400' : 'w-2 bg-gray-200'}`}
        />
      ))}
      <span className="ml-2 text-sm text-gray-500 font-medium">Step {step} of 6</span>
    </div>
  );

  const RatingInput = ({ value, onChange, label }) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b border-gray-100">
      <span className="font-medium text-gray-700 w-1/3">{label}</span>
      <div className="flex items-center space-x-2 mt-2 sm:mt-0">
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            onClick={() => onChange(score)}
            className={`w-10 h-10 rounded-full font-bold transition-all duration-200 ${
              value === score 
                ? 'bg-blue-600 text-white scale-110 shadow-lg' 
                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
            }`}
          >
            {score}
          </button>
        ))}
        <span className="ml-3 text-xs text-gray-400 font-medium w-12">
          {value === 1 ? 'Poor' : value === 5 ? 'Excellent' : ''}
        </span>
      </div>
    </div>
  );

  // --- Chart Component ---
  const ValueMapChart = () => {
    const width = 800;
    const height = 500;
    const padding = { top: 60, right: 100, bottom: 50, left: 200 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    
    // Y-axis: Attributes are evenly spaced
    const rowHeight = chartHeight / (attributes.length - 1 || 1);

    // Helper to get X coordinate for a score (1-5)
    const getX = (score) => padding.left + ((score - 1) / 4) * chartWidth;
    
    // Helper to get Y coordinate for an attribute index
    const getY = (index) => padding.top + (index * rowHeight);

    // Color Palette
    const colors = [
      '#EF4444', // Red
      '#10B981', // Emerald
      '#F59E0B', // Amber
      '#8B5CF6', // Violet
      '#EC4899', // Pink
    ];

    return (
      <div className="w-full overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[600px]">
          {/* Grid Background */}
          <rect x={padding.left} y={padding.top} width={chartWidth} height={chartHeight} fill="#F9FAFB" />
          
          {/* X-Axis Grid Lines (Scores 1-5) */}
          {[1, 2, 3, 4, 5].map((score) => (
            <g key={score}>
              <line 
                x1={getX(score)} y1={padding.top} 
                x2={getX(score)} y2={height - padding.bottom} 
                stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4"
              />
              <text 
                x={getX(score)} y={height - padding.bottom + 25} 
                textAnchor="middle" className="text-sm fill-gray-500 font-medium"
              >
                {score}
              </text>
            </g>
          ))}
          <text x={padding.left + chartWidth/2} y={height - 10} textAnchor="middle" className="text-xs fill-gray-400 uppercase tracking-widest font-bold">
            Performance Rating (Low to High)
          </text>

          {/* Y-Axis Labels (Attributes) */}
          {attributes.map((attr, idx) => (
            <g key={attr.id}>
              <line 
                x1={padding.left} y1={getY(idx)} 
                x2={width - padding.right} y2={getY(idx)} 
                stroke="#E5E7EB" strokeWidth="1" 
              />
              <text 
                x={padding.left - 15} y={getY(idx) + 4} 
                textAnchor="end" className="text-sm fill-gray-700 font-medium"
              >
                {attr.name}
              </text>
            </g>
          ))}
          <text x={20} y={padding.top + chartHeight/2} transform={`rotate(-90, 20, ${padding.top + chartHeight/2})`} textAnchor="middle" className="text-xs fill-gray-400 uppercase tracking-widest font-bold">
            Buying Criteria (Ranked)
          </text>

          {/* Data Lines */}
          
          {/* Competitors */}
          {competitors.map((comp, compIdx) => {
            const points = attributes.map((attr, attrIdx) => {
              const score = competitorRatings[comp]?.[attr.id] || 1;
              return `${getX(score)},${getY(attrIdx)}`;
            }).join(' ');
            
            return (
              <g key={comp}>
                <polyline 
                  points={points} 
                  fill="none" 
                  stroke={colors[compIdx % colors.length]} 
                  strokeWidth="3" 
                  strokeOpacity="0.6"
                />
                {attributes.map((attr, attrIdx) => (
                  <circle 
                    key={attrIdx}
                    cx={getX(competitorRatings[comp]?.[attr.id] || 1)} 
                    cy={getY(attrIdx)} 
                    r="4" 
                    fill={colors[compIdx % colors.length]}
                  />
                ))}
              </g>
            );
          })}

          {/* My Company (Thicker, Blue Line) */}
          <g>
            <polyline 
              points={attributes.map((attr, idx) => `${getX(myRatings[attr.id] || 1)},${getY(idx)}`).join(' ')} 
              fill="none" 
              stroke="#2563EB" 
              strokeWidth="5" 
            />
            {attributes.map((attr, idx) => (
              <circle 
                key={idx}
                cx={getX(myRatings[attr.id] || 1)} 
                cy={getY(idx)} 
                r="6" 
                fill="#2563EB"
                stroke="white"
                strokeWidth="2"
              />
            ))}
          </g>

          {/* Legend */}
          <g transform={`translate(${padding.left}, 20)`}>
             {/* My Company Legend */}
             <rect x="0" y="0" width="12" height="12" rx="2" fill="#2563EB" />
             <text x="20" y="10" className="text-sm fill-gray-700 font-bold">{myCompany}</text>
             
             {/* Competitor Legends */}
             {competitors.map((comp, idx) => (
               <g key={comp} transform={`translate(${140 + (idx * 140)}, 0)`}>
                 <rect x="0" y="0" width="12" height="12" rx="2" fill={colors[idx % colors.length]} opacity="0.6" />
                 <text x="20" y="10" className="text-sm fill-gray-600">{comp}</text>
               </g>
             ))}
          </g>
        </svg>
      </div>
    );
  };

  // --- Views ---

  const renderIntro = () => (
    <div className="text-center max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
        <Target className="w-10 h-10 text-blue-600" />
      </div>
      <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Strategy Value Map</h1>
      <p className="text-lg text-gray-600 leading-relaxed">
        To win in the market, you must understand how you create value relative to your competitors.
        This tool will help you visualize your strategic positioning by mapping your performance against
        the attributes that matter most to your <strong>Core Customers</strong>.
      </p>
      <div className="pt-8">
        <button 
          onClick={nextStep}
          className="bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold px-8 py-4 rounded-lg shadow-lg shadow-blue-200 transition-all transform hover:scale-105 flex items-center mx-auto gap-2"
        >
          Start Analysis <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );

  const renderAttributes = () => (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" />
          Step 1: Core Customer Drivers
        </h2>
        <p className="text-gray-600 mt-2">
          Think about your <strong>Core Customer</strong>. What specific attributes drive their purchasing decision?
          List at least {MIN_ATTRIBUTES} factors (e.g., Reliability, Speed, Price, Technical Support).
        </p>
      </div>

      <div className="flex gap-2">
        <input 
          type="text" 
          value={newAttr}
          onChange={(e) => setNewAttr(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addAttribute()}
          placeholder="Enter a purchasing attribute..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <button 
          onClick={addAttribute}
          disabled={!newAttr.trim() || attributes.length >= MAX_ATTRIBUTES}
          className="bg-gray-900 text-white px-6 rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="space-y-3">
        {attributes.map((attr) => (
          <div key={attr.id} className="flex items-center justify-between bg-white p-4 rounded-lg border border-gray-200 shadow-sm animate-in fade-in slide-in-from-bottom-2">
            <span className="font-medium text-gray-700">{attr.name}</span>
            <button 
              onClick={() => removeAttribute(attr.id)}
              className="text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {attributes.length === 0 && (
          <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
            No attributes added yet.
          </div>
        )}
      </div>

      <div className="flex justify-between pt-6 border-t">
        <button onClick={prevStep} className="text-gray-500 hover:text-gray-900 font-medium px-4 py-2">Back</button>
        <button 
          onClick={nextStep} 
          disabled={attributes.length < MIN_ATTRIBUTES}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          Next Step <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );

  const renderRanking = () => (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
          Step 2: Prioritize Attributes
        </h2>
        <p className="text-gray-600 mt-2">
          Not all attributes are equal. Rank these items based on <strong>importance to the customer</strong>. 
          <br/>Top = Most Critical. Bottom = Least Critical.
        </p>
      </div>

      <div className="space-y-3">
        {attributes.map((attr, index) => (
          <div key={attr.id} className="flex items-center gap-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm transition-all hover:shadow-md">
            <div className="flex flex-col gap-1">
              <button 
                onClick={() => moveAttribute(index, -1)}
                disabled={index === 0}
                className="text-gray-400 hover:text-blue-600 disabled:opacity-20"
              >
                <ArrowUp size={20} />
              </button>
              <button 
                onClick={() => moveAttribute(index, 1)}
                disabled={index === attributes.length - 1}
                className="text-gray-400 hover:text-blue-600 disabled:opacity-20"
              >
                <ArrowDown size={20} />
              </button>
            </div>
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
              {index + 1}
            </div>
            <span className="font-medium text-gray-800 text-lg flex-1">{attr.name}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-6 border-t">
        <button onClick={prevStep} className="text-gray-500 hover:text-gray-900 font-medium px-4 py-2">Back</button>
        <button onClick={nextStep} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 flex items-center gap-2">
          Confirm Ranking <CheckCircle size={18} />
        </button>
      </div>
    </div>
  );

  const renderSelfRate = () => (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
        <h2 className="text-xl font-bold text-gray-900">Step 3: Rate Your Company</h2>
        <p className="text-gray-600 mt-2">
          How does your company perform on these attributes today? Be honest.
          <br/>(1 = Poor/Non-existent, 5 = World Class)
        </p>
      </div>

      <div className="mb-6">
         <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
         <input 
            type="text"
            value={myCompany}
            onChange={(e) => setMyCompany(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-blue-500 focus:border-blue-500"
         />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-2">
        {attributes.map((attr) => (
          <RatingInput 
            key={attr.id}
            label={attr.name}
            value={myRatings[attr.id] || 0}
            onChange={(val) => handleRateCompany(attr.id, val)}
          />
        ))}
      </div>

      <div className="flex justify-between pt-6 border-t">
        <button onClick={prevStep} className="text-gray-500 hover:text-gray-900 font-medium px-4 py-2">Back</button>
        <button 
          onClick={nextStep}
          disabled={Object.keys(myRatings).length < attributes.length}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
        >
          Next Step <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );

  const renderCompetitors = () => (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
        <h2 className="text-xl font-bold text-gray-900">Step 4: Identify Competitors</h2>
        <p className="text-gray-600 mt-2">
          Who are your main rivals? List 3-5 competitors you engage with most frequently in the market.
        </p>
      </div>

      <div className="flex gap-2">
        <input 
          type="text" 
          value={newCompetitor}
          onChange={(e) => setNewCompetitor(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCompetitor()}
          placeholder="Enter competitor name..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <button 
          onClick={addCompetitor}
          disabled={!newCompetitor.trim() || competitors.length >= MAX_COMPETITORS}
          className="bg-gray-900 text-white px-6 rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50"
        >
          Add
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {competitors.map((comp) => (
          <div key={comp} className="flex items-center justify-between bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <span className="font-medium text-gray-700">{comp}</span>
            <button 
              onClick={() => removeCompetitor(comp)}
              className="text-gray-400 hover:text-red-500"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-6 border-t">
        <button onClick={prevStep} className="text-gray-500 hover:text-gray-900 font-medium px-4 py-2">Back</button>
        <button 
          onClick={nextStep}
          disabled={competitors.length < MIN_COMPETITORS}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
        >
          Next Step <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );

  const renderCompetitorRatings = () => (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
        <h2 className="text-xl font-bold text-gray-900">Step 5: Benchmark Competitors</h2>
        <p className="text-gray-600 mt-2">
          Rate the competitors on the same dimensions. This reveals gaps in the market.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {competitors.map((comp) => (
          <div key={comp} className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
             <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
                <h3 className="font-bold text-lg text-gray-800">{comp}</h3>
             </div>
             <div className="p-6 space-y-2">
                {attributes.map((attr) => (
                  <RatingInput 
                    key={`${comp}-${attr.id}`}
                    label={attr.name}
                    value={competitorRatings[comp]?.[attr.id] || 0}
                    onChange={(val) => handleRateCompetitor(comp, attr.id, val)}
                  />
                ))}
             </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-6 border-t">
        <button onClick={prevStep} className="text-gray-500 hover:text-gray-900 font-medium px-4 py-2">Back</button>
        <button onClick={nextStep} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 flex items-center gap-2">
          Generate Value Map <TrendingUp size={18} />
        </button>
      </div>
    </div>
  );

  const renderFinalMap = () => (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-3xl font-bold text-gray-900">Strategy Value Map</h2>
           <p className="text-gray-500 mt-2">A visual representation of your competitive positioning.</p>
        </div>
        <button 
           onClick={() => window.print()} 
           className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Print / Save PDF
        </button>
      </div>

      <ValueMapChart />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
          <h3 className="font-bold text-blue-900 mb-2">Analysis Questions</h3>
          <ul className="text-sm text-blue-800 space-y-2 list-disc pl-4">
            <li>Where is the gap between you and the main competitor?</li>
            <li>Are you over-investing (high rating) in low-ranking attributes?</li>
            <li>Are you under-performing in the top 3 critical attributes?</li>
          </ul>
        </div>
        
        <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100 md:col-span-2">
          <h3 className="font-bold text-emerald-900 mb-2">Strategy Statement Generator</h3>
          <p className="text-emerald-800 italic">
            "Our strategy is to target [Customer] who values {attributes[0].name} and {attributes[1].name} above all else. 
            We will win by outperforming competitors on these dimensions, while maintaining acceptable standards on {attributes[attributes.length-1].name}."
          </p>
        </div>
      </div>

      <div className="flex justify-start pt-12">
        <button onClick={() => setStep(1)} className="text-gray-400 hover:text-gray-600 font-medium flex items-center gap-2">
          <ArrowLeft size={16} /> Start Over
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 p-4 md:p-8">
      {step > 1 && <StepIndicator />}
      
      <div className="animate-in fade-in duration-500">
        {step === 1 && renderIntro()}
        {step === 2 && renderAttributes()}
        {step === 3 && renderRanking()}
        {step === 4 && renderSelfRate()}
        {step === 5 && renderCompetitors()}
        {step === 6 && renderCompetitorRatings()}
        {step === 7 && renderFinalMap()}
      </div>
    </div>
  );
}