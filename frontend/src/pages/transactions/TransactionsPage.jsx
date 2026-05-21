import { useState } from 'react'
import { useTransactions } from '../../hooks/useTransactions'
import { TransactionForm } from '../../components/ui/TransactionForm'
import { CategoryBadge } from '../../components/ui/CategoryBadge'
import { formatCurrency } from '../../utils/formatCurrency'
import { CATEGORIES } from '../../utils/categories'
import {
  Plus, Search, Pencil, Trash2,
  ArrowUpRight, ArrowDownRight, X, SlidersHorizontal
} from 'lucide-react'

function ConfirmSheet({ message, onConfirm, onCancel }) {
  return (
    <>
      <div className="sheet-overlay" onClick={onCancel} />
      <div className="sheet z-50">
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-surface-300 rounded-full" />
        </div>
        <div className="px-5 pt-4 pb-6">
          <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center mb-4">
            <Trash2 size={20} className="text-red-500" />
          </div>
          <h3 className="text-base font-semibold text-ink-900 mb-1">Delete Transaction?</h3>
          <p className="text-sm text-ink-500 mb-6">{message}</p>
          <div className="flex gap-3">
            <button onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
            <button
              onClick={onConfirm}
              className="flex-1 bg-red-500 text-white font-semibold py-3 rounded-xl
                         active:bg-red-600 transition-all touch-manipulation"
            >Delete</button>
          </div>
          <div style={{ height: 'env(safe-area-inset-bottom)' }} />
        </div>
      </div>
    </>
  )
}

function FilterSheet({ filterType, filterCat, onType, onCat, onClear, onClose }) {
  return (
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <div className="sheet z-50">
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-surface-300 rounded-full" />
        </div>
        <div className="px-5 pt-3 pb-4">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-semibold text-ink-900">Filter</h3>
            <button onClick={onClose} className="btn-icon"><X size={18} /></button>
          </div>

          <p className="label mb-3">Type</p>
          <div className="flex gap-2 mb-5">
            {['', 'income', 'expense'].map(t => (
              <button key={t} onClick={() => onType(t)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all touch-manipulation
                  ${filterType === t
                    ? 'bg-brand-100 text-brand-700'
                    : 'bg-surface-100 text-ink-500'}`}
              >
                {t === '' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          <p className="label mb-3">Category</p>
          <div className="flex flex-wrap gap-2 mb-5">
            <button onClick={() => onCat('')}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium touch-manipulation
                ${!filterCat ? 'bg-brand-100 text-brand-700' : 'bg-surface-100 text-ink-500'}`}
            >All</button>
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => onCat(filterCat === c ? '' : c)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium touch-manipulation
                  ${filterCat === c ? 'bg-brand-100 text-brand-700' : 'bg-surface-100 text-ink-500'}`}
              >{c}</button>
            ))}
          </div>

          <div className="flex gap-3">
            <button onClick={onClear} className="btn-secondary flex-1">Clear all</button>
            <button onClick={onClose} className="btn-primary flex-1">Apply</button>
          </div>
          <div style={{ height: 'env(safe-area-inset-bottom)' }} />
        </div>
      </div>
    </>
  )
}

export default function TransactionsPage() {
  const { transactions, isLoading, addTransaction, updateTransaction, deleteTransaction } = useTransactions()
  const [showForm,    setShowForm]    = useState(false)
  const [editing,     setEditing]     = useState(null)
  const [deleting,    setDeleting]    = useState(null)
  const [showFilter,  setShowFilter]  = useState(false)
  const [search,      setSearch]      = useState('')
  const [filterType,  setFilterType]  = useState('')
  const [filterCat,   setFilterCat]   = useState('')

  const handleAdd    = async (d) => { await addTransaction(d);             setShowForm(false) }
  const handleEdit   = async (d) => { await updateTransaction(editing.id, d); setEditing(null) }
  const handleDelete = async ()  => { await deleteTransaction(deleting.id);   setDeleting(null) }
  const clearFilters = () => { setSearch(''); setFilterType(''); setFilterCat('') }

  const filtered = transactions.filter(t => {
    const matchS = !search || (t.description || '').toLowerCase().includes(search.toLowerCase())
                            || (t.category || '').toLowerCase().includes(search.toLowerCase())
    const matchT = !filterType || t.type === filterType
    const matchC = !filterCat  || t.category === filterCat
    return matchS && matchT && matchC
  })

  const hasFilters    = search || filterType || filterCat
  const activeFilters = [filterType, filterCat].filter(Boolean).length

  const income  = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  // Group by date for mobile card list
  const grouped = filtered.reduce((acc, t) => {
    const key = t.date || 'Unknown'
    if (!acc[key]) acc[key] = []
    acc[key].push(t)
    return acc
  }, {})

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink-900">Transactions</h2>
          <p className="text-xs text-ink-400 mt-0.5">
            {filtered.length} record{filtered.length !== 1 ? 's' : ''}{hasFilters ? ' (filtered)' : ''}
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 py-2.5 px-4">
          <Plus size={17} /> Add
        </button>
      </div>

      {/* Summary pills */}
      {filtered.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-0.5 -mx-0.5 px-0.5">
          <div className="flex-shrink-0 flex items-center gap-1.5 bg-emerald-50 text-emerald-700
                          px-3 py-1.5 rounded-xl text-xs font-semibold">
            <ArrowUpRight size={13} /> {formatCurrency(income)}
          </div>
          <div className="flex-shrink-0 flex items-center gap-1.5 bg-red-50 text-red-600
                          px-3 py-1.5 rounded-xl text-xs font-semibold">
            <ArrowDownRight size={13} /> {formatCurrency(expense)}
          </div>
          <div className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold
            ${income - expense >= 0 ? 'bg-brand-50 text-brand-700' : 'bg-orange-50 text-orange-700'}`}>
            Net {formatCurrency(income - expense)}
          </div>
        </div>
      )}

      {/* Search + filter row */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search" placeholder="Search…"
            value={search} onChange={e => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <button
          onClick={() => setShowFilter(true)}
          className={`btn-icon relative flex-shrink-0 rounded-xl
            ${activeFilters > 0 ? 'bg-brand-50 text-brand-600' : ''}`}
        >
          <SlidersHorizontal size={18} />
          {activeFilters > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-600 text-white
                             text-[9px] font-bold rounded-full flex items-center justify-center">
              {activeFilters}
            </span>
          )}
        </button>
      </div>

      {/* Active filter chips */}
      {hasFilters && (
        <div className="flex flex-wrap gap-2">
          {filterType && (
            <span className="flex items-center gap-1.5 bg-brand-100 text-brand-700
                             text-xs font-medium px-3 py-1.5 rounded-full">
              {filterType}
              <button onClick={() => setFilterType('')}><X size={11} /></button>
            </span>
          )}
          {filterCat && (
            <span className="flex items-center gap-1.5 bg-brand-100 text-brand-700
                             text-xs font-medium px-3 py-1.5 rounded-full">
              {filterCat}
              <button onClick={() => setFilterCat('')}><X size={11} /></button>
            </span>
          )}
          {search && (
            <span className="flex items-center gap-1.5 bg-brand-100 text-brand-700
                             text-xs font-medium px-3 py-1.5 rounded-full">
              "{search}"
              <button onClick={() => setSearch('')}><X size={11} /></button>
            </span>
          )}
        </div>
      )}

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="h-16 bg-surface-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-surface-100 flex items-center justify-center text-3xl mx-auto mb-3">
            {hasFilters ? '🔍' : '💳'}
          </div>
          <p className="text-sm font-medium text-ink-700">
            {hasFilters ? 'No matching transactions' : 'No transactions yet'}
          </p>
          <p className="text-xs text-ink-400 mt-1">
            {hasFilters ? 'Adjust your filters' : 'Tap Add to record your first one'}
          </p>
        </div>
      ) : (
        /* ── Desktop table (hidden on mobile) ───────────── */
        <>
          <div className="hidden sm:block card !p-0 overflow-hidden">
            <div className="grid grid-cols-[1fr_100px_110px_80px_80px] gap-4
                            px-5 py-3 border-b border-surface-100 bg-surface-50">
              {['Description','Category','Date','Amount',''].map((h,i) => (
                <span key={i} className="text-xs font-semibold text-ink-400 uppercase tracking-wider">{h}</span>
              ))}
            </div>
            <div className="divide-y divide-surface-100">
              {filtered.map(txn => (
                <div key={txn.id}
                  className="grid grid-cols-[1fr_100px_110px_80px_80px] gap-4
                             px-5 py-4 hover:bg-surface-50 transition-colors group items-center">
                  <p className="text-sm font-medium text-ink-800 truncate">{txn.description || '—'}</p>
                  <CategoryBadge category={txn.category} size="xs" />
                  <span className="text-sm text-ink-500">{txn.date}</span>
                  <span className={`text-sm font-semibold flex items-center gap-0.5
                    ${txn.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                    {txn.type === 'income' ? <ArrowUpRight size={13}/> : <ArrowDownRight size={13}/>}
                    {formatCurrency(txn.amount)}
                  </span>
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setEditing(txn)}
                      className="p-1.5 rounded-lg text-ink-400 hover:text-brand-600 hover:bg-brand-50 transition-all">
                      <Pencil size={13}/>
                    </button>
                    <button onClick={() => setDeleting(txn)}
                      className="p-1.5 rounded-lg text-ink-400 hover:text-red-500 hover:bg-red-50 transition-all">
                      <Trash2 size={13}/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Mobile card list grouped by date ─────────── */}
          <div className="sm:hidden space-y-4">
            {Object.entries(grouped)
              .sort(([a],[b]) => (a < b ? 1 : -1))
              .map(([date, txns]) => (
              <div key={date}>
                <p className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-2 px-1">
                  {date}
                </p>
                <div className="card !p-0 overflow-hidden">
                  {txns.map((txn, i) => (
                    <div key={txn.id}
                      className={`flex items-center gap-3 px-4 py-4
                        ${i < txns.length - 1 ? 'border-b border-surface-100' : ''}`}
                    >
                      {/* Category icon */}
                      <div className="flex-1 min-w-0 flex items-center gap-3">
                        <CategoryBadge category={txn.category} size="xs" />
                        <p className="text-sm font-medium text-ink-800 truncate flex-1">
                          {txn.description || txn.category}
                        </p>
                      </div>

                      {/* Amount */}
                      <span className={`text-sm font-semibold flex-shrink-0
                        ${txn.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                        {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                      </span>

                      {/* Actions */}
                      <div className="flex gap-0.5 flex-shrink-0">
                        <button onClick={() => setEditing(txn)} className="btn-icon w-9 h-9">
                          <Pencil size={14}/>
                        </button>
                        <button onClick={() => setDeleting(txn)} className="btn-icon w-9 h-9">
                          <Trash2 size={14}/>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Modals / Sheets */}
      {showForm   && <TransactionForm onSubmit={handleAdd}  onCancel={() => setShowForm(false)} />}
      {editing    && <TransactionForm initial={editing} onSubmit={handleEdit} onCancel={() => setEditing(null)} />}
      {deleting   && (
        <ConfirmSheet
          message={`Delete "${deleting.description || deleting.category}"? This can't be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
      {showFilter && (
        <FilterSheet
          filterType={filterType} filterCat={filterCat}
          onType={setFilterType} onCat={setFilterCat}
          onClear={clearFilters} onClose={() => setShowFilter(false)}
        />
      )}
    </div>
  )
}
