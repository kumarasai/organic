import React, { useState, useEffect, useMemo } from 'react';
import { 
  MessageSquare, Mail, Trash2, CheckCircle, 
  XCircle, AlertCircle, Calendar, User, Search, RefreshCw, 
  ChevronDown, ExternalLink, HelpCircle
} from 'lucide-react';
import { queryService } from '../services/queryService';
import { SupportQuery } from '../types';

export const AdminQueries: React.FC = () => {
  const [queries, setQueries] = useState<SupportQuery[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'resolved' | 'ignored'>('all');
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  const fetchQueries = async () => {
    setIsLoading(true);
    try {
      const data = await queryService.getQueries();
      setQueries(data);
    } catch (err) {
      console.error('Error fetching queries:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQueries();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: 'pending' | 'resolved' | 'ignored') => {
    setActionInProgress(id);
    try {
      const updated = await queryService.updateQueryStatus(id, newStatus);
      setQueries(prev => prev.map(q => q.id === id ? updated : q));
    } catch (err) {
      alert('Failed to update query status.');
    } finally {
      setActionInProgress(null);
    }
  };

  const handleDeleteQuery = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this inquiry? This action cannot be undone.')) {
      return;
    }
    setActionInProgress(id);
    try {
      await queryService.deleteQuery(id);
      setQueries(prev => prev.filter(q => q.id !== id));
    } catch (err) {
      alert('Failed to delete query.');
    } finally {
      setActionInProgress(null);
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    return {
      total: queries.length,
      pending: queries.filter(q => q.status === 'pending').length,
      resolved: queries.filter(q => q.status === 'resolved').length,
      ignored: queries.filter(q => q.status === 'ignored').length,
    };
  }, [queries]);

  // Filtering & Search
  const filteredQueries = useMemo(() => {
    return queries.filter(q => {
      const matchesSearch = 
        q.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.message.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [queries, searchTerm, statusFilter]);

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-8 pb-10">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-organic-beige-dark/40 shadow-soft p-6 rounded-3xl">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-organic-leaf">
            <MessageSquare size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">Inquiry Desk</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Customer Support Queries</h1>
          <p className="text-xs text-organic-forest-light/60 font-semibold">Track and manage customer communications, feedback, and wholesale service inquiries.</p>
        </div>

        <button 
          onClick={fetchQueries}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-organic-beige-light hover:bg-organic-beige-dark/30 text-organic-forest border border-organic-beige-dark/50 rounded-xl text-xs font-bold transition-all shadow-xs disabled:opacity-50"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-xs font-semibold text-organic-forest-light">
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Total Inquiries</span>
            <p className="text-xl font-extrabold text-organic-forest-dark">{stats.total}</p>
          </div>
          <div className="bg-organic-leaf/10 p-3 rounded-xl text-organic-leaf"><MessageSquare size={20} /></div>
        </div>

        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Pending Response</span>
            <p className="text-xl font-extrabold text-amber-600">{stats.pending}</p>
          </div>
          <div className="bg-amber-50 p-3 rounded-xl text-amber-500"><AlertCircle size={20} /></div>
        </div>

        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Resolved</span>
            <p className="text-xl font-extrabold text-organic-leaf">{stats.resolved}</p>
          </div>
          <div className="bg-organic-leaf/10 p-3 rounded-xl text-organic-leaf"><CheckCircle size={20} /></div>
        </div>

        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Ignored</span>
            <p className="text-xl font-extrabold text-organic-forest-light/60">{stats.ignored}</p>
          </div>
          <div className="bg-organic-beige p-3 rounded-xl text-organic-forest-light/60"><XCircle size={20} /></div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-organic-forest-light/40" size={16} />
          <input 
            type="text"
            placeholder="Search by name, email, subject, or message content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-organic-leaf font-semibold text-organic-forest-dark"
          />
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-bold text-organic-forest-light">
          <button 
            onClick={() => setStatusFilter('all')}
            className={`px-4 py-2 rounded-xl transition-all border ${
              statusFilter === 'all' 
                ? 'bg-organic-leaf text-white border-organic-leaf shadow-sm' 
                : 'bg-organic-beige-light/45 hover:bg-organic-beige-light/85 border-organic-beige-dark/50'
            }`}
          >
            All Queries ({stats.total})
          </button>
          <button 
            onClick={() => setStatusFilter('pending')}
            className={`px-4 py-2 rounded-xl transition-all border ${
              statusFilter === 'pending' 
                ? 'bg-amber-500 text-white border-amber-500 shadow-sm' 
                : 'bg-organic-beige-light/45 hover:bg-organic-beige-light/85 border-organic-beige-dark/50'
            }`}
          >
            Pending ({stats.pending})
          </button>
          <button 
            onClick={() => setStatusFilter('resolved')}
            className={`px-4 py-2 rounded-xl transition-all border ${
              statusFilter === 'resolved' 
                ? 'bg-organic-leaf text-white border-organic-leaf shadow-sm' 
                : 'bg-organic-beige-light/45 hover:bg-organic-beige-light/85 border-organic-beige-dark/50'
            }`}
          >
            Resolved ({stats.resolved})
          </button>
          <button 
            onClick={() => setStatusFilter('ignored')}
            className={`px-4 py-2 rounded-xl transition-all border ${
              statusFilter === 'ignored' 
                ? 'bg-organic-forest text-white border-organic-forest shadow-sm' 
                : 'bg-organic-beige-light/45 hover:bg-organic-beige-light/85 border-organic-beige-dark/50'
            }`}
          >
            Ignored ({stats.ignored})
          </button>
        </div>
      </div>

      {/* Main List */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-organic-beige-dark/40 shadow-soft p-6 space-y-4 animate-pulse">
              <div className="flex justify-between items-start">
                <div className="space-y-2 w-1/3">
                  <div className="h-4 bg-organic-beige rounded" />
                  <div className="h-3 bg-organic-beige rounded w-2/3" />
                </div>
                <div className="h-6 bg-organic-beige rounded w-20" />
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-organic-beige rounded w-full" />
                <div className="h-3 bg-organic-beige rounded w-5/6" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredQueries.length === 0 ? (
        <div className="py-16 bg-white border border-organic-beige-dark/40 shadow-soft rounded-3xl text-center space-y-3">
          <HelpCircle size={48} className="text-organic-forest-light/30 mx-auto" />
          <h3 className="font-display font-bold text-base text-organic-forest">No Support Queries Found</h3>
          <p className="text-xs text-organic-forest-light/50 font-medium max-w-sm mx-auto">
            {searchTerm || statusFilter !== 'all' 
              ? "We couldn't find any inquiries matching your filters. Try clearing search keywords." 
              : "No customer contact requests have been submitted yet. When a user submits the contact form, it will show up here."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredQueries.map((query) => (
            <div 
              key={query.id} 
              className={`bg-white rounded-2xl border transition-all shadow-soft p-6 flex flex-col justify-between gap-6 hover-lift relative ${
                actionInProgress === query.id ? 'opacity-50 pointer-events-none' : ''
              } ${
                query.status === 'pending' ? 'border-amber-200/60 border-l-4 border-l-amber-500' :
                query.status === 'resolved' ? 'border-organic-leaf-light/20 border-l-4 border-l-organic-leaf' :
                'border-organic-beige-dark/30 border-l-4 border-l-organic-forest-light/50'
              }`}
            >
              <div className="space-y-4">
                {/* Card Top Details */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-organic-sage-dark uppercase font-bold tracking-wider block">
                      Subject: {query.subject}
                    </span>
                    <h3 className="font-display font-extrabold text-base text-organic-forest-dark flex items-center gap-1.5">
                      {query.subject}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-organic-forest-light/60 font-semibold pt-1">
                      <span className="flex items-center gap-1"><User size={13} className="text-organic-leaf" /> {query.name}</span>
                      <span>•</span>
                      <a 
                        href={`mailto:${query.email}`} 
                        className="flex items-center gap-1 text-organic-leaf hover:underline"
                        title="Click to draft a reply"
                      >
                        <Mail size={13} /> {query.email} <ExternalLink size={10} />
                      </a>
                    </div>
                  </div>

                  {/* Status Badges & Controls */}
                  <div className="flex items-center gap-2 self-start">
                    <span className={`px-3 py-1 rounded-full text-[9px] uppercase tracking-wider font-bold border ${
                      query.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                      query.status === 'resolved' ? 'bg-green-50 text-organic-leaf border-green-200' :
                      'bg-organic-beige text-organic-forest-light/70 border-organic-beige-dark'
                    }`}>
                      {query.status}
                    </span>
                  </div>
                </div>

                {/* Message Body */}
                <div className="bg-organic-beige-light/35 border border-organic-beige-dark/30 rounded-xl p-4 text-xs leading-relaxed font-medium text-organic-forest-dark/90 whitespace-pre-wrap">
                  {query.message}
                </div>
              </div>

              {/* Bottom Actions Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-organic-beige-dark/20 text-xs font-bold text-organic-forest-light">
                <div className="flex items-center gap-1.5 text-organic-forest-light/55 font-semibold">
                  <Calendar size={13} />
                  <span>Submitted {formatDate(query.createdAt)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative group">
                    <button className="px-3.5 py-2 bg-organic-beige-light hover:bg-organic-beige-dark/40 border border-organic-beige-dark/50 rounded-xl flex items-center gap-1 transition-all">
                      <span>Change Status</span>
                      <ChevronDown size={12} />
                    </button>
                    {/* Hover Dropdown */}
                    <div className="absolute right-0 bottom-full mb-1 w-36 bg-white border border-organic-beige-dark rounded-xl shadow-premium p-1.5 hidden group-hover:block hover:block z-20">
                      <button 
                        onClick={() => handleUpdateStatus(query.id, 'pending')}
                        className="w-full text-left px-3 py-2 text-[11px] rounded-lg hover:bg-amber-50 text-amber-600 flex items-center gap-1.5"
                      >
                        <AlertCircle size={12} /> Mark Pending
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(query.id, 'resolved')}
                        className="w-full text-left px-3 py-2 text-[11px] rounded-lg hover:bg-green-50 text-organic-leaf flex items-center gap-1.5"
                      >
                        <CheckCircle size={12} /> Mark Resolved
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(query.id, 'ignored')}
                        className="w-full text-left px-3 py-2 text-[11px] rounded-lg hover:bg-organic-beige text-organic-forest-light flex items-center gap-1.5"
                      >
                        <XCircle size={12} /> Mark Ignored
                      </button>
                    </div>
                  </div>

                  <a
                    href={`mailto:${query.email}?subject=RE: ${encodeURIComponent(query.subject)}`}
                    className="px-4 py-2 bg-organic-leaf hover:bg-organic-leaf-dark text-white rounded-xl flex items-center gap-1 transition-all shadow-sm"
                  >
                    <Mail size={13} /> Reply Email
                  </a>

                  <button 
                    onClick={() => handleDeleteQuery(query.id)}
                    className="p-2 border border-red-200 hover:bg-red-50 text-red-500 rounded-xl transition-all"
                    title="Delete permanently"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};
export default AdminQueries;
