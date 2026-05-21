import { useState, useRef, useEffect } from 'react'
import { Bell, CheckCheck, AlertTriangle, Target, TrendingUp, X } from 'lucide-react'
import { useNotifications } from '../../hooks/useNotifications'

const TYPE_META = {
  budget_warning:   { icon: AlertTriangle, color: '#f59e0b', bg: '#fef3c7' },
  budget_exceeded:  { icon: AlertTriangle, color: '#f04438', bg: '#fee2e2' },
  goal_completed:   { icon: Target,        color: '#12b76a', bg: '#dcfce7' },
  goal_milestone:   { icon: Target,        color: '#444ce7', bg: '#e8eaff' },
  goal_off_track:   { icon: TrendingUp,    color: '#f59e0b', bg: '#fef3c7' },
  unusual_spending: { icon: TrendingUp,    color: '#f04438', bg: '#fee2e2' },
}

function timeAgo(iso) {
  const diff = Math.floor((Date.now() - new Date(iso)) / 1000)
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)

  // Close on outside click (desktop)
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleClick = (n) => { if (!n.read) markRead(n.id) }

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="btn-icon relative"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 min-w-4 h-4 bg-red-500 text-white
                           text-[9px] font-bold rounded-full flex items-center justify-center px-1
                           pointer-events-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* ── Desktop dropdown ─────────────────────────────────────────── */}
      {open && (
        <>
          {/* Mobile: full-screen overlay sheet */}
          <div className="sm:hidden sheet-overlay" onClick={() => setOpen(false)} />
          <div className="
            sm:hidden sheet z-50
          ">
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-surface-300 rounded-full" />
            </div>
            <NotificationPanel
              notifications={notifications}
              unreadCount={unreadCount}
              onClose={() => setOpen(false)}
              onClickItem={handleClick}
              onMarkAll={markAllRead}
            />
          </div>

          {/* Desktop: dropdown */}
          <div className="hidden sm:block absolute right-0 top-12 w-80 bg-white
                          rounded-2xl shadow-card-lg border border-surface-200 z-50
                          animate-slide-up overflow-hidden">
            <NotificationPanel
              notifications={notifications}
              unreadCount={unreadCount}
              onClose={() => setOpen(false)}
              onClickItem={handleClick}
              onMarkAll={markAllRead}
            />
          </div>
        </>
      )}
    </div>
  )
}

function NotificationPanel({ notifications, unreadCount, onClose, onClickItem, onMarkAll }) {
  return (
    <>
      <div className="flex items-center justify-between px-5 py-3 border-b border-surface-100">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-ink-900">Notifications</span>
          {unreadCount > 0 && (
            <span className="bg-red-100 text-red-600 text-xs font-semibold px-1.5 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              onClick={onMarkAll}
              className="text-xs text-brand-600 hover:text-brand-800 flex items-center gap-1
                         px-2.5 py-2 rounded-lg hover:bg-brand-50 transition-colors touch-manipulation"
            >
              <CheckCheck size={12} /> Mark all read
            </button>
          )}
          <button onClick={onClose} className="btn-icon sm:w-8 sm:h-8">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="max-h-96 sm:max-h-80 overflow-y-auto overscroll-contain">
        {notifications.length === 0 ? (
          <div className="py-12 text-center">
            <Bell size={28} className="text-ink-200 mx-auto mb-2" />
            <p className="text-sm text-ink-400">You're all caught up</p>
          </div>
        ) : (
          notifications.map(n => {
            const meta = TYPE_META[n.type] || TYPE_META.unusual_spending
            const Icon = meta.icon
            return (
              <button
                key={n.id}
                onClick={() => onClickItem(n)}
                className={`w-full text-left flex gap-3 px-5 py-4 border-b border-surface-50
                            transition-colors last:border-0 touch-manipulation
                            ${n.read ? 'hover:bg-surface-50' : 'bg-brand-50/40 hover:bg-brand-50'}`}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: meta.bg }}
                >
                  <Icon size={15} style={{ color: meta.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm leading-snug text-ink-800 ${!n.read ? 'font-semibold' : ''}`}>
                      {n.title}
                    </p>
                    {!n.read && (
                      <div className="w-2 h-2 bg-brand-500 rounded-full flex-shrink-0 mt-1" />
                    )}
                  </div>
                  <p className="text-xs text-ink-500 mt-0.5 line-clamp-2">{n.body}</p>
                  <p className="text-[10px] text-ink-300 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
              </button>
            )
          })
        )}
      </div>
      <div style={{ height: 'env(safe-area-inset-bottom)' }} />
    </>
  )
}
