'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Camera, MapPin, Loader2, CheckCircle, Sparkles, X } from 'lucide-react';
import { issuesApi, mediaApi, aiApi } from '../../../lib/api';
import toast from 'react-hot-toast';

// front-end categories and mapping to server enum values
const CATEGORIES = [
  { id: 'road', label: 'Road & Pavement', icon: '🛣️' },
  { id: 'water', label: 'Water & Drainage', icon: '💧' },
  { id: 'lighting', label: 'Street Lighting', icon: '💡' },
  { id: 'waste', label: 'Waste Management', icon: '🗑️' },
  { id: 'trees', label: 'Trees & Parks', icon: '🌳' },
  { id: 'traffic', label: 'Traffic & Signals', icon: '🚦' },
  { id: 'building', label: 'Public Buildings', icon: '🏢' },
  { id: 'noise', label: 'Noise Complaint', icon: '🔊' },
  { id: 'other', label: 'Other', icon: '❓' },
];

export default function ReportPage() {
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', severity: '', address: '', latitude: 28.6139, longitude: 77.2090 });
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const CATEGORY_MAP: Record<string, string> = {
    road: 'ROADS',
    water: 'WATER',
    lighting: 'ELECTRICITY',
    waste: 'WASTE',
    trees: 'PARKS',
    traffic: 'TRANSPORT',
    building: 'BUILDINGS',
    noise: 'ENVIRONMENT',
    other: 'OTHER',
  };

  useEffect(() => {
    if (step === 3 && navigator.geolocation) {
      setFormData(p => ({ ...p, address: 'Detecting location...' }));
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          setFormData(p => ({ ...p, latitude, longitude }));
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await res.json();
            if (data && data.display_name) {
              setFormData(p => ({ ...p, address: data.display_name }));
            } else {
              setFormData(p => ({ ...p, address: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}` }));
            }
          } catch (err) {
            setFormData(p => ({ ...p, address: '' }));
          }
        },
        (err) => {
          setFormData(p => ({ ...p, address: '' }));
        }
      );
    }
  }, [step]);

  const analyzeWithAI = async (title: string, desc: string) => {
    if (!desc || desc.length < 20) return;
    setAnalyzing(true);
    try {
      const res = await aiApi.analyzeText(title, desc);
      const data = res.data;
      if (data && data.suggestion) {
        setAiSuggestion(data.suggestion);
        if (data.severity && !formData.severity) {
          setFormData(p => ({ ...p, severity: data.severity }));
        }
      } else {
        setAiSuggestion('AI analyzed your description to help prioritize this issue.');
      }
    } catch (err) {
      console.error('AI Analysis Failed:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)].slice(0, 5));
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.description || !category) {
      toast.error('Please fill in all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await issuesApi.create({
        title: formData.title,
        description: formData.description + (additionalDetails ? '\n\nAdditional Details:\n' + additionalDetails : ''),
        category: CATEGORY_MAP[category] || 'OTHER',
        severity: formData.severity,
        address: formData.address,
        latitude: formData.latitude,
        longitude: formData.longitude
      });

      const issueId = res.data.id;
      if (files.length > 0) {
        await mediaApi.upload(issueId, files);
      }

      setSubmitted(true);
      setTimeout(() => {
        window.location.href = '/citizen';
      }, 2000);
    } catch (err: any) {
      if (err?.response?.data?.errors) {
        const msgs = err.response.data.errors.map((e: any) => `${e.path || e.param || e.field || 'Field'}: ${e.msg || e.message || 'Invalid'}`).join(', ');
        toast.error(`Validation Error: ${msgs}`);
      } else if (err?.response?.data?.error) {
        toast.error(err.response.data.error);
      } else {
        toast.error('Failed to submit report. Please try again later.');
      }
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 text-center max-w-sm shadow-lg">
          <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900">Issue Reported!</h2>
          <p className="text-slate-500 mt-2">Your report has been submitted and AI is analyzing it. Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3">
        {step > 1 ? (
          <button onClick={() => setStep(step - 1)}><ArrowLeft size={20} className="text-slate-500" /></button>
        ) : (
          <Link href="/citizen"><ArrowLeft size={20} className="text-slate-500" /></Link>
        )}
        <h1 className="font-bold text-slate-900">Report an Issue</h1>
        <div className="ml-auto flex gap-1">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`w-6 h-1.5 rounded-full ${step >= s ? 'bg-blue-600' : 'bg-slate-200'}`} />
          ))}
        </div>
      </div>

      <div className="p-4">
        {step === 1 && (
          <div>
            <h2 className="font-semibold text-slate-900 mb-4">What type of issue?</h2>
            <div className="grid grid-cols-2 gap-3">
              {CATEGORIES.map((cat) => (
                <button key={cat.id} onClick={() => { setCategory(cat.id); setStep(2); }}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${category === cat.id ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white hover:border-blue-300'}`}>
                  <div className="text-2xl mb-1">{cat.icon}</div>
                  <div className="text-sm font-medium text-slate-900">{cat.label}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-slate-900">Describe the issue</h2>

            {/* AI suggestion banner */}
            {aiSuggestion && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2">
                <Sparkles size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-blue-800">{aiSuggestion}</p>
              </div>
            )}
            {analyzing && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-2">
                <Loader2 size={16} className="text-slate-500 animate-spin" />
                <p className="text-sm text-slate-600">AI analyzing...</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Brief title for the issue"
                value={formData.title}
                onChange={(e) => setFormData(p => ({ ...p, title: e.target.value }))} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea rows={4} className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Describe the problem in detail..."
                value={formData.description}
                onChange={(e) => {
                  setFormData(p => ({ ...p, description: e.target.value }));
                  if (e.target.value.length > 20) analyzeWithAI(formData.title, e.target.value);
                }} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Additional Details (Optional)</label>
              <textarea rows={2} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Any other relevant information?"
                value={additionalDetails}
                onChange={(e) => setAdditionalDetails(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Severity</label>
              <div className="grid grid-cols-4 gap-2">
                {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((s) => (
                  <button key={s} onClick={() => setFormData(p => ({ ...p, severity: s }))}
                    className={`py-1.5 text-xs font-medium rounded-lg border transition-all ${formData.severity === s ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Photos (Max 5)</label>
              <input type="file" multiple accept="image/*,video/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center gap-2 text-slate-500 hover:border-blue-400 hover:text-blue-600 transition-colors"
                type="button"
              >
                <Camera size={24} />
                <span className="text-sm">Add photos or video</span>
              </button>
              {files.length > 0 && (
                <div className="flex gap-2 mt-2 overflow-x-auto pb-2">
                  {files.map((file, i) => {
                    const isImage = file.type.startsWith('image/');
                    const previewUrl = isImage ? URL.createObjectURL(file) : null;
                    return (
                      <div key={i} className="relative w-16 h-16 bg-slate-100 rounded-lg flex-shrink-0 border border-slate-200 overflow-hidden">
                        <button onClick={() => removeFile(i)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5"><X size={12} /></button>
                        {isImage && previewUrl ? (
                          <img src={previewUrl} alt={file.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 px-1 text-center break-all">
                            {file.name}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <button onClick={() => {
              if (formData.title.length < 5) {
                toast.error('Title must be at least 5 characters');
                return;
              }
              if (formData.description.length < 10) {
                toast.error('Description must be at least 10 characters');
                return;
              }
              if (!formData.severity) {
                toast.error('Please select a severity level');
                return;
              }
              setStep(3);
            }}
              className="w-full bg-blue-600 text-white rounded-xl py-3 font-semibold hover:bg-blue-700 transition-colors">
              Next: Location
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-slate-900">Confirm location</h2>
            <div className="bg-slate-200 rounded-xl h-56 flex items-center justify-center text-slate-500">
              <div className="text-center">
                <MapPin size={32} className="mx-auto mb-2 text-blue-600" />
                <p className="text-sm">Lat {formData.latitude.toFixed(4)}, Lng {formData.longitude.toFixed(4)}</p>
                <p className="text-xs text-slate-400">Using your GPS location</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Address (auto-detected)</label>
              <input className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.address}
                onChange={(e) => setFormData(p => ({ ...p, address: e.target.value }))} />
            </div>

            {/* Summary */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <h3 className="text-sm font-medium text-slate-700 mb-2">Report Summary</h3>
              <div className="space-y-1 text-sm text-slate-600">
                <div>
                  Category: <span className="font-medium">
                    {CATEGORIES.find((c) => c.id === category)?.label || 'Other'}
                  </span>
                </div>
                <div>Title: <span className="font-medium">{formData.title || 'Untitled'}</span></div>
                <div>Severity: <span className="font-medium">{formData.severity || 'MEDIUM'}</span></div>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)} disabled={isSubmitting}
                className="w-1/3 flex items-center justify-center gap-2 bg-slate-200 text-slate-700 rounded-xl py-3 font-semibold hover:bg-slate-300 transition-colors">
                Back
              </button>
              <button onClick={handleSubmit} disabled={isSubmitting}
                className="w-2/3 flex items-center justify-center gap-2 bg-green-600 text-white rounded-xl py-3 font-semibold hover:bg-green-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
                {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : 'Submit Report'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
