import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { MessageSquare, Send, ArrowLeft, Edit, Trash2 } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { StatusBadge } from '@/components/common/Badge'
import { Avatar } from '@/components/common/Avatar'
import { getLead, getInteractions, createInteraction, updateLead } from '@/services/api'
import { useToast } from '@/context/ToastContext'
import { formatDateTime } from '@/utils/formatters'
import { LEAD_STATUSES } from '@/utils/constants'
import type { Lead, LeadStatus } from '@/types'

interface Props {
  lead: Lead
  onClose: () => void
}

export function LeadDetail({ lead, onClose }: Props) {
  const [note, setNote] = useState('')
  const { addToast } = useToast()
  const qc = useQueryClient()

  const { data: fullLead } = useQuery({
    queryKey: ['lead', lead.id],
    queryFn: async () => (await getLead(lead.id)).data,
  })

  const { data: interactions = [] } = useQuery({
    queryKey: ['interactions', lead.id],
    queryFn: async () => (await getInteractions(lead.id)).data,
  })

  const noteMut = useMutation({
    mutationFn: () => createInteraction(lead.id, note),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['interactions', lead.id] }); setNote(''); addToast('Note ajoutée', 'success') },
    onError: () => addToast('Erreur', 'error'),
  })

  const statusMut = useMutation({
    mutationFn: (status: LeadStatus) => updateLead(lead.id, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); addToast('Statut mis à jour', 'success') },
  })

  const current = fullLead || lead

  return (
    <div className="space-y-6">
      <button onClick={onClose} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Retour
      </button>

      <div className="flex items-start gap-4">
        <Avatar name={current.name} size="lg" />
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900">{current.name}</h3>
          <p className="text-gray-500">{current.company}</p>
          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
            <span>{current.email}</span>
            <span>{current.phone}</span>
          </div>
        </div>
        <StatusBadge status={current.status} />
      </div>

      {/* Status change */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Changer le statut</label>
        <div className="flex flex-wrap gap-2">
          {LEAD_STATUSES.map((s) => (
            <button
              key={s.value}
              onClick={() => statusMut.mutate(s.value as LeadStatus)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                current.status === s.value ? `${s.bgColor} ${s.textColor} border-current` : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
      {current.notes && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-1">Notes</h4>
          <p className="text-sm text-gray-600">{current.notes}</p>
        </div>
      )}

      {/* Interactions */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
          <MessageSquare className="w-4 h-4" /> Historique des interactions
        </h4>
        <div className="space-y-3 max-h-60 overflow-y-auto">
          {interactions.length === 0 && <p className="text-sm text-gray-400">Aucune interaction</p>}
          {interactions.map((i: { id: number; content: string; created_at: string }) => (
            <div key={i.id} className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm text-gray-700">{i.content}</p>
              <p className="text-xs text-gray-400 mt-1">{formatDateTime(i.created_at)}</p>
            </div>
          ))}
        </div>

        {/* Add note */}
        <div className="flex gap-2 mt-3">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ajouter une note..."
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
            onKeyDown={(e) => e.key === 'Enter' && note.trim() && noteMut.mutate()}
          />
          <Button onClick={() => noteMut.mutate()} disabled={!note.trim()} size="sm">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
