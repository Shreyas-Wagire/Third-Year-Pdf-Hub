import { useState, useEffect } from 'react';
import { FileText, Eye, Plus, X } from 'lucide-react';
import { supabase } from './lib/supabase';

interface PDF {
  id: string;
  title: string;
  pdf_url: string;
  view_count: number;
  created_at: string;
}

function App() {
  const [pdfs, setPdfs] = useState<PDF[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPDFs();
  }, []);

  const fetchPDFs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('pdfs')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPdfs(data);
    }
    setLoading(false);
  };

  const addPDF = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;

    const { error } = await supabase
      .from('pdfs')
      .insert([{ title: newTitle, pdf_url: newUrl }]);

    if (!error) {
      setNewTitle('');
      setNewUrl('');
      setShowAddForm(false);
      fetchPDFs();
    }
  };

  const incrementViewCount = async (pdf: PDF) => {
    await supabase
      .from('pdfs')
      .update({ view_count: pdf.view_count + 1 })
      .eq('id', pdf.id);

    fetchPDFs();
    window.open(pdf.pdf_url, '_blank');
  };

  const deletePDF = async (id: string) => {
    const { error } = await supabase
      .from('pdfs')
      .delete()
      .eq('id', id);

    if (!error) {
      fetchPDFs();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-slate-800 mb-3">Techverse - PDF Library</h1>
          <p className="text-slate-600 text-lg">All the academic PDFs are available here</p>
        </div>

        <div className="mb-8 flex justify-between items-center">
          <div className="text-slate-700">
            <span className="font-semibold text-2xl">{pdfs.length}</span>
            <span className="ml-2 text-slate-600">PDFs available</span>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors font-medium shadow-lg"
          >
            {showAddForm ? <X size={20} /> : <Plus size={20} />}
            {showAddForm ? 'Cancel' : 'Add PDF'}
          </button>
        </div>

        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-slate-200">
            <h2 className="text-2xl font-semibold text-slate-800 mb-4">Add New PDF</h2>
            <form onSubmit={addPDF} className="space-y-4">
              <div>
                <label className="block text-slate-700 font-medium mb-2">PDF Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Enter PDF title..."
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-700 font-medium mb-2">PDF URL</label>
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://example.com/document.pdf"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-lg font-medium transition-colors"
              >
                Add PDF
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-slate-300 border-t-slate-800 rounded-full animate-spin"></div>
          </div>
        ) : pdfs.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-slate-200">
            <FileText size={64} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No PDFs yet</h3>
            <p className="text-slate-500">Click "Add PDF" to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pdfs.map((pdf) => (
              <div
                key={pdf.id}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all border border-slate-200 overflow-hidden group"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <FileText size={40} className="text-slate-700" />
                    <button
                      onClick={() => deletePDF(pdf.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-3 line-clamp-2 min-h-[3.5rem]">
                    {pdf.title}
                  </h3>
                  <div className="flex items-center gap-2 text-slate-600 mb-4">
                    <Eye size={18} />
                    <span className="font-medium">{pdf.view_count}</span>
                    <span className="text-sm">views</span>
                  </div>
                  <button
                    onClick={() => incrementViewCount(pdf)}
                    className="w-full bg-slate-100 hover:bg-slate-800 hover:text-white text-slate-700 py-2.5 rounded-lg transition-colors font-medium"
                  >
                    Open PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
