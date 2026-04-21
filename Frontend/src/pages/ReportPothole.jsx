import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/apiClient';
import { AlertCircle, MapPin, Send } from 'lucide-react';

export const ReportPothole = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    location: '',
    severity: 'Medium',
    description: '',
    imageUrl: null
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, imageUrl: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.createReport({
        ...formData,
        reportedById: user.id
      });
      navigate('/dashboard'); // Go back to dashboard on success
    } catch(err) {
      alert("Error reporting pothole");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Report a Pothole</h1>
        <p className="text-surface-500 mt-2">Help keep our streets safe by reporting road damage.</p>
      </div>

      <div className="glass-card p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label-text flex items-center gap-2"><MapPin className="w-4 h-4" /> Location (Address or Coordinates)</label>
            <input required type="text" className="input-field" placeholder="e.g. 123 Main St near crosswalk" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
          </div>

          <div>
            <label className="label-text flex items-center gap-2">📷 Upload Photo</label>
            <input type="file" accept="image/*" onChange={handleImageChange} className="block w-full text-sm text-surface-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-surface-800 file:text-white hover:file:bg-surface-700 transition-colors" />
            {formData.imageUrl && <img src={formData.imageUrl} alt="Preview" className="mt-4 h-32 rounded-xl object-cover" />}
          </div>

          <div>
            <label className="label-text flex items-center gap-2"><AlertCircle className="w-4 h-4" /> Severity Level</label>
            <div className="grid grid-cols-3 gap-4 mt-2">
              {['Low', 'Medium', 'High'].map((level) => (
                <label key={level} className={`cursor-pointer border rounded-xl p-4 text-center transition-all ${
                  formData.severity === level 
                    ? 'border-primary-500 bg-primary-500/10 text-primary-500 font-bold' 
                    : 'border-surface-300 hover:border-surface-400 text-surface-600'
                }`}>
                  <input type="radio" name="severity" value={level} className="sr-only" checked={formData.severity === level} onChange={() => setFormData({...formData, severity: level})} />
                  {level}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="label-text">Description</label>
            <textarea required rows={4} className="input-field resize-none" placeholder="Describe the size, depth, and any hazards..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>

          <div className="pt-4 flex items-center justify-end gap-4">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading ? 'Submitting...' : <><Send className="w-4 h-4"/> Submit Report</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
