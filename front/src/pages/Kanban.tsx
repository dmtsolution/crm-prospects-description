import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { getLeads, updateLead } from '@/services/api'
import { useToast } from '@/context/ToastContext'
import { StatusBadge } from '@/components/common/Badge'
import { Avatar } from '@/components/common/Avatar'
import { LEAD_STATUSES } from '@/utils/constants'
import type { Lead, LeadStatus } from '@/types'
import { KanbanColumn } from '@/components/leads/KanbanColumn'
import { KanbanCard } from '@/components/leads/KanbanCard'

const COLUMNS: { id: LeadStatus; title: string; color: string; bgColor: string; borderColor: string }[] = [
  { id: 'inbox', title: 'Boîte de réception', color: '#6366f1', bgColor: 'bg-indigo-50', borderColor: 'border-indigo-200' },
  { id: 'followup', title: 'En suivi', color: '#f59e0b', bgColor: 'bg-amber-50', borderColor: 'border-amber-200' },
  { id: 'qualified', title: 'Qualifié', color: '#3b82f6', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
  { id: 'converted', title: 'Converti', color: '#10b981', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200' },
]

export function Kanban() {
  const [activeLead, setActiveLead] = useState<Lead | null>(null)
  const { addToast } = useToast()
  const qc = useQueryClient()

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const { data: leads = [], isLoading } = useQuery({
    queryKey: ['leads', 'kanban'],
    queryFn: async () => (await getLeads()).data,
  })

  const updateMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: LeadStatus }) => updateLead(id, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); addToast('Statut mis à jour', 'success') },
    onError: () => addToast('Erreur lors de la mise à jour', 'error'),
  })

  const handleDragStart = (event: DragStartEvent) => {
    const lead = leads.find((l) => l.id === Number(event.active.id))
    if (lead) setActiveLead(lead)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveLead(null)
    const { active, over } = event
    if (!over) return

    const leadId = Number(active.id)
    const newStatus = over.id as LeadStatus
    const lead = leads.find((l) => l.id === leadId)

    if (lead && lead.status !== newStatus && COLUMNS.some((c) => c.id === newStatus)) {
      updateMut.mutate({ id: leadId, status: newStatus })
    }
  }

  const getColumnLeads = (status: LeadStatus) => leads.filter((l) => l.status === status)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-8rem)]">
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 h-full">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              id={col.id}
              title={col.title}
              count={getColumnLeads(col.id).length}
              color={col.color}
              bgColor={col.bgColor}
              borderColor={col.borderColor}
            >
              <SortableContext items={getColumnLeads(col.id).map((l) => l.id)} strategy={verticalListSortingStrategy}>
                {getColumnLeads(col.id).map((lead) => (
                  <KanbanCard key={lead.id} lead={lead} />
                ))}
              </SortableContext>
            </KanbanColumn>
          ))}
        </div>

        <DragOverlay>
          {activeLead ? (
            <div className="bg-white rounded-lg shadow-xl border border-gray-200 p-4 w-72 rotate-3 opacity-90">
              <div className="flex items-center gap-2 mb-2">
                <Avatar name={activeLead.name} size="sm" />
                <span className="font-medium text-gray-900">{activeLead.name}</span>
              </div>
              <p className="text-sm text-gray-500">{activeLead.company}</p>
              <div className="mt-2"><StatusBadge status={activeLead.status} /></div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
