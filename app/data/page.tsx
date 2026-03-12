'use client';

import { useEffect, useState } from 'react';

interface Item {
  id: number;
  heading: string;
  paragraph: string;
}

export default function DataPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [editId, setEditId] = useState<number | null>(null);
  const [editHeading, setEditHeading] = useState('');
  const [editParagraph, setEditParagraph] = useState('');
  const [newHeading, setNewHeading] = useState('');
  const [newParagraph, setNewParagraph] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showPasswordError, setShowPasswordError] = useState(false);

  const CORRECT_PASSWORD = 'admin123'; // Change this to your desired password

  useEffect(() => {
    const storedAuth = localStorage.getItem('dataPageAuth');
    if (storedAuth === 'true') {
      setIsAuthenticated(true);
      fetchItems();
    } else {
      setLoading(false);
    }
  }, []);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === CORRECT_PASSWORD) {
      setIsAuthenticated(true);
      localStorage.setItem('dataPageAuth', 'true');
      fetchItems();
    } else {
      setShowPasswordError(true);
      setPassword('');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('dataPageAuth');
    setIsAuthenticated(false);
    setPassword('');
    setShowPasswordError(false);
  };

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/data');
      const result = await res.json();
      setItems(result);
    } catch (error) {
      setMessage('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newHeading || !newParagraph) {
      setMessage('Please fill all fields');
      return;
    }

    try {
      const res = await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heading: newHeading, paragraph: newParagraph }),
      });

      if (res.ok) {
        const result = await res.json();
        setItems([result, ...items]);
        setShowAddForm(false);
        setNewHeading('');
        setNewParagraph('');
        setMessage('Item added successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Failed to add item');
      }
    } catch (error) {
      setMessage('Failed to add item');
    }
  };

  const handleEdit = (item: Item) => {
    setEditId(item.id);
    setEditHeading(item.heading);
    setEditParagraph(item.paragraph);
  };

  const handleUpdate = async () => {
    if (editId === null) return;

    try {
      const res = await fetch('/api/data', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editId, heading: editHeading, paragraph: editParagraph }),
      });

      if (res.ok) {
        const result = await res.json();
        setItems(items.map((item) => (item.id === editId ? result : item)));
        setEditId(null);
        setMessage('Item updated successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Failed to update item');
      }
    } catch (error) {
      setMessage('Failed to update item');
    }
  };

  const handleCancel = () => {
    setEditId(null);
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/data?id=${id}`, { method: 'DELETE' });

      if (res.ok) {
        setItems(items.filter((item) => item.id !== id));
        setMessage('Item deleted successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Failed to delete item');
      }
    } catch (error) {
      setMessage('Failed to delete item');
    }
  };

  // Password Protection Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 flex items-center justify-center px-4">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8 w-full max-w-md border border-white/20">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-fuchsia-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-fuchsia-600 bg-clip-text text-transparent mb-2">
              Secured Area
            </h1>
            <p className="text-purple-600 text-sm">Enter password to continue</p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-purple-800 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setShowPasswordError(false);
                }}
                placeholder="Enter password..."
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 text-sm text-black placeholder-gray-400 ${
                  showPasswordError ? 'border-red-400' : 'border-purple-200'
                }`}
              />
              {showPasswordError && (
                <p className="text-red-600 text-xs mt-1">❌ Incorrect password</p>
              )}
            </div>
            <button
              type="submit"
              className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-bold rounded-xl hover:from-purple-700 hover:to-fuchsia-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-all duration-200 shadow-lg"
            >
              Login
            </button>
          </form>

          <div className="mt-6 text-center">
            <a
              href="/"
              className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-800 font-semibold text-sm transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Chatbot
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-purple-200 border-t-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 py-6 sm:py-8 px-3 sm:px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent mb-2">
            Services Manager
          </h1>
          <p className="text-purple-600 text-sm sm:text-base font-medium">
            Manage your Suriname Bouwtekenaar services
          </p>
        </div>

        {/* Top Bar */}
        <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg p-4 mb-6 border border-white/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="text-sm font-semibold text-gray-700">Secured</span>
          </div>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 bg-red-100 text-red-700 font-semibold rounded-lg hover:bg-red-200 transition-all duration-200 text-sm flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl overflow-hidden border border-white/20">
          {/* Add Button */}
          <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="w-full px-4 py-3 bg-white text-purple-700 font-bold rounded-xl hover:bg-purple-50 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all duration-200 shadow-md flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              {showAddForm ? 'Cancel' : 'Add New Service'}
            </button>

            {/* Add Form */}
            {showAddForm && (
              <div className="mt-4 p-4 bg-white/90 backdrop-blur rounded-xl border-2 border-purple-200">
                <h3 className="text-base font-bold text-purple-900 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add New Service
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-purple-800 mb-1.5">Title</label>
                    <input
                      type="text"
                      value={newHeading}
                      onChange={(e) => setNewHeading(e.target.value)}
                      placeholder="Enter title..."
                      className="w-full px-3 py-2.5 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 text-sm text-black placeholder-gray-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-purple-800 mb-1.5">Description</label>
                    <textarea
                      value={newParagraph}
                      onChange={(e) => setNewParagraph(e.target.value)}
                      placeholder="Enter description..."
                      rows={3}
                      className="w-full px-3 py-2.5 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 text-sm text-black placeholder-gray-400 resize-none"
                    />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={handleAdd}
                      className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-300 transition-all duration-200 text-sm"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setShowAddForm(false);
                        setNewHeading('');
                        setNewParagraph('');
                      }}
                      className="px-4 py-2.5 bg-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300 transition-all duration-200 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Message Toast */}
          {message && (
            <div className="mx-4 sm:mx-6 mt-4 p-3 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg shadow-sm">
              <p className="text-green-800 text-xs sm:text-sm font-bold flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {message}
              </p>
            </div>
          )}

          {/* Items List Header */}
          <div className="px-4 sm:px-6 py-3 bg-gradient-to-r from-purple-50 to-fuchsia-50 border-b border-purple-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-bold text-purple-900 flex items-center gap-2">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                All Services
              </h2>
              <span className="px-3 py-1 bg-purple-600 text-white font-bold rounded-full text-xs sm:text-sm shadow-md">
                {items.length}
              </span>
            </div>
          </div>

          {/* Items List */}
          <div className="px-4 sm:px-6 py-4">
            {items.length === 0 ? (
              <div className="text-center py-10">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-purple-100 rounded-full mb-4">
                  <svg className="w-7 h-7 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-purple-900 mb-1">No services yet</h3>
                <p className="text-purple-600 text-sm">Click "Add New Service" to create your first service!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className={`group bg-gradient-to-br from-white to-purple-50 rounded-xl p-4 border-2 transition-all duration-200 hover:shadow-lg ${
                      index === 0 ? 'border-green-400 ring-2 ring-green-200' : 'border-purple-100'
                    }`}
                  >
                    {index === 0 && (
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 bg-green-500 text-white text-xs font-bold rounded-full">
                          ✨ New
                        </span>
                      </div>
                    )}
                    
                    {editId === item.id ? (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-purple-800 mb-1.5">Title</label>
                          <input
                            type="text"
                            value={editHeading}
                            onChange={(e) => setEditHeading(e.target.value)}
                            className="w-full px-3 py-2 border-2 border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 text-sm text-black"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-purple-800 mb-1.5">Description</label>
                          <textarea
                            value={editParagraph}
                            onChange={(e) => setEditParagraph(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 border-2 border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 text-sm text-black resize-none"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={handleUpdate}
                            className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-300 transition-all duration-200 text-sm"
                          >
                            Update
                          </button>
                          <button
                            onClick={handleCancel}
                            className="px-4 py-2 bg-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300 transition-all duration-200 text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex justify-between items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-base sm:text-lg font-bold text-purple-900 flex items-center gap-2">
                              <span className="w-6 h-6 sm:w-7 sm:h-7 bg-gradient-to-br from-purple-500 to-fuchsia-500 text-white rounded-md flex items-center justify-center text-xs font-bold shadow-sm flex-shrink-0">
                                {item.id}
                              </span>
                              <span className="truncate">{item.heading}</span>
                            </h3>
                            <p className="mt-2 text-gray-700 leading-relaxed text-sm sm:text-base pl-8 line-clamp-3">
                              {item.paragraph}
                            </p>
                          </div>
                          <div className="flex gap-1.5 flex-shrink-0">
                            <button
                              onClick={() => handleEdit(item)}
                              className="p-2 text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-lg transition-all duration-200 hover:scale-105"
                              title="Edit"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-all duration-200 hover:scale-105"
                              title="Delete"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Info Card */}
        <div className="mt-6 bg-white/80 backdrop-blur-lg rounded-xl shadow-lg p-4 border border-white/20">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-fuchsia-500 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-purple-900">How it works</h3>
              <p className="mt-1.5 text-purple-700 leading-relaxed text-xs sm:text-sm">
                This app uses <code className="bg-purple-100 px-2 py-0.5 rounded text-xs font-semibold">data.txt</code> as a database.
                New services appear at the top with a "New" badge.
              </p>
            </div>
          </div>
        </div>

        {/* Back to Home Link */}
        <div className="mt-6 text-center">
          <a href="/" className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-800 font-semibold transition-colors text-sm sm:text-base">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Chatbot
          </a>
        </div>
      </div>
    </div>
  );
}
