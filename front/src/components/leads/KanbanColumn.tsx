import { useDroppable } from '@dnd-kit/core'

interface KanbanColumnProps {
  id: string
  title: string
  count: number
  color: string
  bgColor: string
  borderColor: string
  children: React.ReactNode
}

export function KanbanColumn({ id, title, count, color, bgColor, borderColor, children }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div
      className={`${bgColor} border ${borderColor} rounded-xl flex flex-col h-full transition-all ${isOver ? 'ring-2 ring-offset-2 ring-indigo-400' : ''}`}
    >
      <div className="flex items-center justify-between p-3 border-b border-gray-200/50">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
          <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
        </div>
        <span className="bg-white text-gray-700 text-xs font-bold rounded-full px-2 py-0.5 shadow-sm">{count}</span>
      </div>
      <div ref={setNodeRef} className="flex-1 p-2 space-y-2 overflow-y-auto min-h-[100px]">
        {children}
      </div>
    </div>
  )
}
