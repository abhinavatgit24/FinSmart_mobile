import { useState, useEffect } from 'react'
import { X, Sparkles, ChevronDown } from 'lucide-react'
import { CATEGORIES, autoDetectCategory, getCategoryIcon } from '../../utils/categories'

const EMPTY = {
  amount: '', type: 'expense', category: '', description: '',
  date: new Date().toISOString().split('T')[0]
}

export function TransactionForm({ onSubmit, onCancel, initial = null }) {
  const [form, setForm] = useState(initial ? {
    amount:      initial.amount ?? '',
    type:        initial.type ?? 'expense',
    category:    initial.category ?? '',
    description: initial.description ?? '',
    date:        initial.date ?? EMPTY.date,
  } : EMPTY)
  const [errors, setErrors]         = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [autoCategory, setAutoCategory] = useState(null)

  useEffect(() => {
    if (!form.category) {
      setAutoCategory(autoDetectCategory(form.description))
    } else {
      setAutoCategory(null)
    }
  }, [form.description, form.category])

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    if (errors[k]) setErrors(e => ({ ...e, [k]: null }))
  }

  const validate = () => {
    const e = {}
    if (!form.amount || Number(form.amount) <= 0) e.amount = 'Enter a valid amount'
    if (!form.date) e.date = 'Date is required'
    return e
  }

  const handleSubmit = async (ev) => {
    ev?.preventDefault()
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setSubmitting(true)
    try {
      await onSubmit({
        amount:      Number(form.amount),
        type:        form.type,
        category:    form.category || autoCategory || 'Other',
        description: form.description,
        date:        form.date,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const title = initial ? 'Edit Transaction' : 'Add Transaction'

  return (
    <>
      {/* Backdrop */}
      <div className="sheet-overlay" onClick={onCancel} />

      {/* Sheet — full bottom sheet on mobile, centered modal on desktop */}
      <div className="
        fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-card-lg
        animate-sheet-up
        sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2
        sm:w-full sm:max-w-md sm:rounded-3xl sm:animate-slide-up
      ">
        {/* Drag handle — mobile */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-surface-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-4 sm:pt-6 border-b border-surface-100">
          <h2 className="text-base font-semibold text-ink-900">{title}</h2>
          <button onClick={onCancel} className="btn-icon">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto max-h-[80vh] sm:max-h-[600px]">

          {/* Type toggle — large tap targets */}
          <div className="flex gap-2">
            {['expense', 'income'].map(t => (
              <button
                key={t} type="button"
                onClick={() => set('type', t)}
                className={`flex-1 py-3.5 rounded-2xl text-sm font-semibold transition-all border-2 touch-manipulation
                  ${form.type === t
                    ? t === 'expense'
                      ? 'bg-red-50 text-red-600 border-red-300'
                      : 'bg-emerald-50 text-emerald-600 border-emerald-300'
                    : 'bg-surface-50 text-ink-400 border-surface-200'
                  }`}
              >
                {t === 'expense' ? '📤  Expense' : '📥  Income'}
              </button>
            ))}
          </div>

          {/* Amount — large, prominent */}
          <div>
            <label className="label">Amount (₹)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 text-lg font-medium">₹</span>
              <input
                type="number" inputMode="decimal" placeholder="0"
                value={form.amount}
                onChange={e => set('amount', e.target.value)}
                className={`input pl-9 text-xl font-semibold ${errors.amount ? 'border-red-400' : ''}`}
              />
            </div>
            {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="label">Description</label>
            <input
              type="text" placeholder="e.g. Swiggy lunch order"
              value={form.description}
              onChange={e => set('description', e.target.value)}
              className="input"
              autoComplete="off"
            />
            {autoCategory && !form.category && (
              <button
                type="button"
                onClick={() => set('category', autoCategory)}
                className="flex items-center gap-1.5 text-xs text-brand-600 mt-1.5 touch-manipulation"
              >
                <Sparkles size={11} />
                Tap to use: <strong>{getCategoryIcon(autoCategory)} {autoCategory}</strong>
              </button>
            )}
          </div>

          {/* Category — scrollable pill selector instead of dropdown */}
          <div>
            <label className="label">Category</label>
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
              <button
                type="button"
                onClick={() => set('category', '')}
                className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-medium transition-all touch-manipulation
                  ${!form.category
                    ? 'bg-brand-100 text-brand-700'
                    : 'bg-surface-100 text-ink-500 hover:bg-surface-200'
                  }`}
              >
                Auto
              </button>
              {CATEGORIES.map(c => (
                <button
                  key={c} type="button"
                  onClick={() => set('category', form.category === c ? '' : c)}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium
                              transition-all touch-manipulation
                    ${form.category === c
                      ? 'bg-brand-100 text-brand-700'
                      : 'bg-surface-100 text-ink-500 hover:bg-surface-200'
                    }`}
                >
                  <span>{getCategoryIcon(c)}</span>{c}
                </button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={e => set('date', e.target.value)}
              className={`input ${errors.date ? 'border-red-400' : ''}`}
            />
            {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onCancel} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary flex-1"
            >
              {submitting ? 'Saving…' : initial ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>

          {/* Safe area spacer */}
          <div style={{ height: 'env(safe-area-inset-bottom)' }} />
        </div>
      </div>
    </>
  )
}
