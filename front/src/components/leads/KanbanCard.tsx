import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Building2, Mail, Phone } from 'lucide-react'
import { StatusBadge } from '@/components/common/Badge'
import { Avatar } from '@/components/common/Avatar'
import type { Lead } from '@/types'

interface KanbanCardProps {
  lead: Lead
}

export function KanbanCard({ lead }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: lead.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white rounded-lg border border-gray-200 p-3 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${isDragging ? 'opacity-50 shadow-lg' : ''}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Avatar name={lead.name} size="sm" />
        <div className="min-w-0">
          <p className="font-medium text-gray-900 text-sm truncate">{lead.name}</p>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Building2 className="w-3 h-3" />
            <span className="truncate">{lead.company}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
        <Mail className="w-3 h-3 shrink-0" />
        <span className="truncate">{lead.email}</span>
      </div>
      <div className="flex items-center justify-between">
        <StatusBadge status={lead.status} />
      </div>
    </div>
  )
}
