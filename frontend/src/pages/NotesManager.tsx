import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  Folder, FileText, Search, Star, Plus, 
  Sparkles, Bot, Trash2, X, Send, Eye, RefreshCw
} from 'lucide-react';

interface Note {
  id: number;
  title: string;
  folderName: string;
  fileUrl: string;
  ocrContent: string;
  isFavorite: boolean;
}

const NotesManager: React.FC = () => {
  const { user } = useAuth();
  
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [folders, setFolders] = useState<string[]>(['General', 'Computer Science', 'Physics', 'Chemistry']);
  const [activeFolder, setActiveFolder] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Note Creator Form State
  const [title, setTitle] = useState('');
  const [folderName, setFolderName] = useState('General');
  const [fileUrl, setFileUrl] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // AI Chat Side-drawer State
  const [showChatDrawer, setShowChatDrawer] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [ocrLoading, setOcrLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  const fetchNotes = () => {
    if (user?.userId) {
      api.get(`/notes/user/${user.userId}`)
        .then((res) => setNotes(res.data))
        .catch(() => {});
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [user]);

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.userId) return;

    try {
      await api.post('/notes', {
        userId: user.userId,
        title,
        folderName,
        fileUrl: fileUrl || 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=600',
        ocrContent: '',
        isFavorite: false
      });
      fetchNotes();
      setShowAddModal(false);
      setTitle('');
      setFileUrl('');
    } catch (err) {
      alert("Failed to save note.");
    }
  };

  const handleDeleteNote = async (id: number) => {
    try {
      await api.delete(`/notes/${id}`);
      fetchNotes();
      if (selectedNote?.id === id) setSelectedNote(null);
    } catch (err) {
      alert("Failed to delete note.");
    }
  };

  const toggleFavorite = async (id: number) => {
    try {
      await api.post(`/notes/${id}/favorite`);
      fetchNotes();
      if (selectedNote?.id === id) {
        setSelectedNote(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
      }
    } catch (err) {
      alert("Error favoriting note.");
    }
  };

  // Trigger AI OCR transcription
  const triggerOcr = async (note: Note) => {
    setOcrLoading(true);
    try {
      const response = await api.post(`/notes/${note.id}/ocr`, {
        imageUrl: note.fileUrl
      });
      const updatedNote = { ...note, ocrContent: response.data.ocrContent };
      setSelectedNote(updatedNote);
      setNotes(prev => prev.map(n => n.id === note.id ? updatedNote : n));
      alert("OCR transcription compiled!");
    } catch (err) {
      alert("Failed to transcribe image. Mock data was fallback.");
    } finally {
      setOcrLoading(false);
    }
  };

  // Handle AI Chat drawer message sends
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !selectedNote) return;

    const userMsg = inputMessage;
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setInputMessage('');
    setChatLoading(true);

    try {
      // Prompt Gemini about note content
      const response = await api.post('/notes/' + selectedNote.id + '/ocr', {
        imageUrl: `Respond to the student's question: '${userMsg}' using the reference note context: '${selectedNote.ocrContent || selectedNote.title}'. Keep the answer clear.`
      });
      setChatMessages(prev => [...prev, { sender: 'ai', text: response.data.ocrContent }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { sender: 'ai', text: "I couldn't contact the service. Try again." }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Filters
  const filteredNotes = notes.filter((n) => {
    const matchesFolder = activeFolder === 'All' || n.folderName === activeFolder;
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[80vh]">
      
      {/* Sidebar Folders */}
      <div className="lg:col-span-1 p-5 glass-panel rounded-3xl flex flex-col justify-between shadow-premium dark:shadow-premium-dark">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Folders</h3>
            <button 
              onClick={() => setShowAddModal(true)}
              className="p-1 text-indigo-500 hover:bg-indigo-500/10 rounded-full"
              aria-label="Add folder/note"
            >
              <Plus size={18} />
            </button>
          </div>

          <div className="space-y-1.5">
            <button
              onClick={() => setActiveFolder('All')}
              className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs font-semibold ${
                activeFolder === 'All' ? 'bg-indigo-500/10 text-indigo-500' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
              }`}
            >
              <Folder size={14} />
              <span>All Notes</span>
            </button>

            {folders.map(f => (
              <button
                key={f}
                onClick={() => setActiveFolder(f)}
                className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs font-semibold ${
                  activeFolder === f ? 'bg-indigo-500/10 text-indigo-500' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                }`}
              >
                <Folder size={14} />
                <span>{f}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold transition-all border-b-[4px] border-indigo-700 active:translate-y-[2px]"
        >
          Create Note
        </button>
      </div>

      {/* Notes List & Preview Pane */}
      <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
        
        {/* Notes matching active folder */}
        <div className="p-5 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark flex flex-col h-full overflow-hidden">
          <div className="relative mb-4">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
              <Search size={14} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes..."
              className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredNotes.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">No notes in folder.</p>
            ) : (
              filteredNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => setSelectedNote(note)}
                  className={`p-3 rounded-2xl flex items-center justify-between cursor-pointer border transition-all ${
                    selectedNote?.id === note.id 
                      ? 'bg-indigo-500/10 border-indigo-500/30' 
                      : 'bg-slate-100/50 dark:bg-slate-800/20 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate w-40">
                    <FileText size={16} className="text-indigo-400 flex-shrink-0" />
                    <div className="truncate">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{note.title}</h4>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{note.folderName}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(note.id); }}
                      className={`p-1.5 rounded-full ${note.isFavorite ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'}`}
                      aria-label="Favorite note"
                    >
                      <Star size={14} fill={note.isFavorite ? "currentColor" : "none"} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteNote(note.id); }}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-full"
                      aria-label="Delete note"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Note Preview Section */}
        <div className="p-5 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark flex flex-col h-full overflow-hidden justify-between">
          {selectedNote ? (
            <div className="flex-1 flex flex-col justify-between overflow-hidden">
              <div className="overflow-y-auto pr-1 flex-1">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-md font-extrabold text-slate-800 dark:text-white truncate">{selectedNote.title}</h2>
                  <span className="text-[10px] text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded-full font-bold">
                    {selectedNote.folderName}
                  </span>
                </div>

                <img 
                  src={selectedNote.fileUrl} 
                  alt="Note Attachment" 
                  className="w-full h-32 object-cover rounded-2xl mb-4 border border-slate-200 dark:border-slate-800"
                />

                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">AI OCR Transcription</span>
                    <button
                      onClick={() => triggerOcr(selectedNote)}
                      disabled={ocrLoading}
                      className="flex items-center gap-1 text-[10px] font-bold text-indigo-500 hover:text-indigo-400 disabled:opacity-50"
                    >
                      <RefreshCw size={10} className={ocrLoading ? 'animate-spin' : ''} />
                      <span>{selectedNote.ocrContent ? 'Re-run OCR' : 'Transcribe'}</span>
                    </button>
                  </div>

                  {ocrLoading ? (
                    <div className="space-y-2 py-4">
                      <div className="h-3 bg-slate-800 rounded animate-pulse w-full"></div>
                      <div className="h-3 bg-slate-800 rounded animate-pulse w-5/6"></div>
                    </div>
                  ) : selectedNote.ocrContent ? (
                    <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {selectedNote.ocrContent}
                    </p>
                  ) : (
                    <div className="text-center py-6">
                      <Sparkles className="mx-auto text-indigo-400 mb-2" size={18} />
                      <p className="text-[10px] text-slate-400 font-bold">Handwritten notes detected. Click Transcribe to OCR extract text.</p>
                    </div>
                  )}
                </div>
              </div>

              {selectedNote.ocrContent && (
                <button
                  onClick={() => {
                    setChatMessages([
                      { sender: 'ai', text: `Hi! I've loaded your note: "${selectedNote.title}". Ask me to explain concepts, summarize, or translate terms!` }
                    ]);
                    setShowChatDrawer(true);
                  }}
                  className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-2xl text-xs font-bold border-b-[4px] border-indigo-800 active:translate-y-[2px]"
                >
                  <Bot size={14} />
                  <span>Study with Aegis AI</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-center">
              <FileText size={36} className="text-slate-500 mb-2" />
              <p className="text-xs text-slate-400 font-bold">Select a note to preview content and trigger AI OCR transcribing.</p>
            </div>
          )}
        </div>
      </div>

      {/* Creation Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Create Study Note</h3>
            
            <form onSubmit={handleCreateNote} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Note Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Physics Electrostatics Lecture 2"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Select Folder</label>
                  <select
                    value={folderName}
                    onChange={(e) => setFolderName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none"
                  >
                    {folders.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Attachment URL (mock upload)</label>
                  <input
                    type="text"
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    placeholder="https://image-link.png"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold"
                >
                  Create Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Chat Assistant Side-Drawer */}
      {showChatDrawer && selectedNote && (
        <div className="fixed inset-y-0 right-0 w-96 bg-slate-900 border-l border-slate-800 shadow-2xl z-50 flex flex-col justify-between">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
            <div className="flex items-center gap-2 text-violet-400">
              <Bot size={18} />
              <div>
                <h3 className="text-xs font-bold text-white">Aegis AI Assistant</h3>
                <span className="text-[10px] text-slate-500 truncate w-32 block">{selectedNote.title}</span>
              </div>
            </div>
            <button 
              onClick={() => setShowChatDrawer(false)}
              className="text-slate-400 hover:text-white"
              aria-label="Close Chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-grow p-4 overflow-y-auto space-y-3">
            {chatMessages.map((msg, idx) => (
              <div 
                key={idx}
                className={`p-3 rounded-2xl text-xs max-w-[80%] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white ml-auto rounded-tr-none'
                    : 'bg-slate-800 text-slate-200 mr-auto rounded-tl-none'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {chatLoading && (
              <div className="bg-slate-800 text-slate-400 mr-auto rounded-2xl rounded-tl-none p-3 text-xs max-w-[80%] animate-pulse">
                Thinking...
              </div>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 bg-slate-950 flex gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask about this note..."
              className="flex-1 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              className="p-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white active:translate-y-[1px]"
              aria-label="Send Message"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default NotesManager;
