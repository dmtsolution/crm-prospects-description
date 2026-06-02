import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Filter, Trash2, Edit, Eye, RefreshCw } from 'lucide-react'
import { Card, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { StatusBadge } from '@/components/common/Badge'
import { Avatar } from '@/components/common/Avatar'
import { Modal } from '@/components/common/Modal'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { LeadForm } from '@/components/leads/LeadForm'
import { LeadDetail } from '@/components/leads/LeadDetail'
import { getLeads, deleteLead, deleteManyLeads, updateManyLeadStatus } from '@/services/api'
import { useToast } from '@/context/ToastContext'
import { formatDate } from '@/utils/formatters'
import { LEAD_STATUSES } from '@/utils/constants'
import type { Lead, LeadStatus } from '@/types'

export function Leads() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<number[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [viewingLead, setViewingLead] = useState<Lead | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<{ open: boolean; ids: number[] }>({ open: false, ids: [] })
  const [bulkStatus, setBulkStatus] = useState<LeadStatus | ''>('')

  const { addToast } = useToast()
  const qc = useQueryClient()
  const pageSize = 10

  const { data, isLoading } = useQuery({
    queryKey: ['leads', search, statusFilter, page],
    queryFn: async () => {
      const res = await getLeads({ search, status: statusFilter, page: String(page), limit: String(pageSize) })
      return res.data
    },
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => deleteLead(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); addToast('Prospect supprimé', 'success') },
    onError: () => addToast('Erreur lors de la suppression', 'error'),
  })

  const bulkDeleteMut = useMutation({
    mutationFn: () => deleteManyLeads(confirmDelete.ids),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); setSelected([]); setConfirmDelete({ open: false, ids: [] }); addToast('Prospects supprimés', 'success') },
  })

  const bulkStatusMut = useMutation({
    mutationFn: () => updateManyLeadStatus(selected, bulkStatus),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); setSelected([]); setBulkStatus(''); addToast('Statuts mis à jour', 'success') },
  })

  const leads: Lead[] = data?.leads || []
  const totalPages = Math.ceil((data?.total || 0) / pageSize)

  const toggleSelect = (id: number) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const toggleAll = () => {
    setSelected((prev) => (prev.length === leads.length ? [] : leads.map((l) => l.id)))
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Gestion des Prospects"
          subtitle={`${data?.total || 0} prospects au total`}
          action={
            <Button onClick={() => { setEditingLead(null); setShowForm(true) }}>
              <Plus className="w-4 h-4 mr-2" /> Ajouter
            </Button>
          }
        />

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom ou société..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0) }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(0) }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
            >
              <option value="">Tous les statuts</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            {(search || statusFilter) && (
              <Button variant="ghost" onClick={() => { setSearch(''); setStatusFilter(''); setPage(0) }}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Bulk actions */}
        {selected.length > 0 && (
          <div className="flex items-center gap-3 mb-4 p-3 bg-indigo-50 rounded-lg">
            <span className="text-sm font-medium text-indigo-700">{selected.length} sélectionné(s)</span>
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value as LeadStatus | '')}
              className="px-2 py-1 border border-indigo-300 rounded text-sm outline-none"
            >
              <option value="">Changer statut...</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            {bulkStatus && (
              <Button size="sm" onClick={() => bulkStatusMut.mutate()}>Appliquer</Button>
            )}
            <Button size="sm" variant="danger" onClick={() => setConfirmDelete({ open: true, ids: selected })}>
              <Trash2 className="w-3 h-3 mr-1" /> Supprimer
            </Button>
          </div>
        )}

        {/* Table */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4">
                    <input type="checkbox" checked={selected.length === leads.length && leads.length > 0} onChange={toggleAll} className="rounded" />
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Prospect</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Société</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Téléphone</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Statut</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Commercial</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Date</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <input type="checkbox" checked={selected.includes(lead.id)} onChange={() => toggleSelect(lead.id)} className="rounded" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Avatar name={lead.name} size="sm" />
                        <span className="font-medium text-gray-900">{lead.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{lead.company}</td>
                    <td className="py-3 px-4 text-gray-600">{lead.email}</td>
                    <td className="py-3 px-4 text-gray-600">{lead.phone}</td>
                    <td className="py-3 px-4"><StatusBadge status={lead.status} /></td>
                    <td className="py-3 px-4 text-gray-600">{lead.owner?.name || '-'}</td>
                    <td className="py-3 px-4 text-gray-500">{formatDate(lead.created_at)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setViewingLead(lead)} className="p-1.5 rounded-lg hover:bg-gray-100" title="Voir">
                          <Eye className="w-4 h-4 text-gray-500" />
                        </button>
                        <button onClick={() => { setEditingLead(lead); setShowForm(true) }} className="p-1.5 rounded-lg hover:bg-gray-100" title="Modifier">
                          <Edit className="w-4 h-4 text-gray-500" />
                        </button>
                        <button onClick={() => setConfirmDelete({ open: true, ids: [lead.id] })} className="p-1.5 rounded-lg hover:bg-red-50" title="Supprimer">
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {leads.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-gray-500">Aucun prospect trouvé</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Page {page + 1} sur {totalPages}
            </p>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
                Précédent
              </Button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const p = page < 3 ? i : page - 2 + i
                if (p >= totalPages) return null
                return (
                  <Button key={p} variant={p === page ? 'primary' : 'outline'} size="sm" onClick={() => setPage(p)}>
                    {p + 1}
                  </Button>
                )
              })}
              <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>
                Suivant
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Lead Form Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editingLead ? 'Modifier le Prospect' : 'Nouveau Prospect'} size="lg">
        <LeadForm
          lead={editingLead}
          onClose={() => setShowForm(false)}
          onSuccess={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['leads'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }) }}
        />
      </Modal>

      {/* Lead Detail Modal */}
      <Modal open={!!viewingLead} onClose={() => setViewingLead(null)} title="Fiche Prospect" size="lg">
        {viewingLead && <LeadDetail lead={viewingLead} onClose={() => setViewingLead(null)} />}
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer ${confirmDelete.ids.length} prospect(s) ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        onConfirm={() => {
          if (confirmDelete.ids.length === 1) deleteMut.mutate(confirmDelete.ids[0])
          else bulkDeleteMut.mutate()
        }}
        onCancel={() => setConfirmDelete({ open: false, ids: [] })}
      />
    </div>
  )
}
