import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Plus, Search, Edit, Trash2 } from 'lucide-react'
import { Card, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { RoleBadge, StatusBadge } from '@/components/common/Badge'
import { Avatar } from '@/components/common/Avatar'
import { Modal } from '@/components/common/Modal'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Input } from '@/components/common/Input'
import { getUsers, createUser, updateUser, deleteUser } from '@/services/api'
import { useToast } from '@/context/ToastContext'
import { formatDate } from '@/utils/formatters'
import { useAuth } from '@/context/AuthContext'
import type { User, Role } from '@/types'

export function Users() {
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'agent' as Role, parentId: '' })

  const { addToast } = useToast()
  const qc = useQueryClient()
  const { user } = useAuth()

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => (await getUsers()).data,
  })

  const createMut = useMutation({
    mutationFn: () => createUser({ ...formData, parentId: formData.parentId ? Number(formData.parentId) : undefined }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); addToast('Utilisateur créé', 'success'); resetForm() },
    onError: () => addToast('Erreur lors de la création', 'error'),
  })

  const updateMut = useMutation({
    mutationFn: () => updateUser(editingUser!.id, { name: formData.name, email: formData.email, role: formData.role }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); addToast('Utilisateur modifié', 'success'); resetForm() },
    onError: () => addToast('Erreur lors de la modification', 'error'),
  })

  const deleteMut = useMutation({
    mutationFn: () => deleteUser(confirmDelete!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); setConfirmDelete(null); addToast('Utilisateur supprimé', 'success') },
  })

  const resetForm = () => { setShowForm(false); setEditingUser(null); setFormData({ name: '', email: '', password: '', role: 'agent', parentId: '' }) }

  const filtered = users.filter((u: User) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Gestion des Utilisateurs"
          subtitle={`${users.length} utilisateurs`}
          action={
            <Button onClick={() => { resetForm(); setShowForm(true) }}>
              <Plus className="w-4 h-4 mr-2" /> Ajouter
            </Button>
          }
        />

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un utilisateur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Utilisateur</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Rôle</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Date de création</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u: User) => (
                  <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Avatar name={u.name} size="sm" />
                        <span className="font-medium text-gray-900">{u.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{u.email}</td>
                    <td className="py-3 px-4"><RoleBadge role={u.role} /></td>
                    <td className="py-3 px-4 text-gray-500">{formatDate(u.created_at)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setEditingUser(u); setFormData({ name: u.name, email: u.email, password: '', role: u.role, parentId: u.parentId?.toString() || '' }); setShowForm(true) }} className="p-1.5 rounded-lg hover:bg-gray-100">
                          <Edit className="w-4 h-4 text-gray-500" />
                        </button>
                        {u.id !== user?.id && (
                          <button onClick={() => setConfirmDelete(u.id)} className="p-1.5 rounded-lg hover:bg-red-50">
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="py-12 text-center text-gray-500">Aucun utilisateur trouvé</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Form Modal */}
      <Modal open={showForm} onClose={resetForm} title={editingUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}>
        <form onSubmit={(e) => { e.preventDefault(); editingUser ? updateMut.mutate() : createMut.mutate() }} className="space-y-4">
          <Input label="Nom" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value }} />
          <Input label="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          {!editingUser && <Input label="Mot de passe" type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
            <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value as Role })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none">
              <option value="agent">Agent</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button type="button" variant="outline" onClick={resetForm}>Annuler</Button>
            <Button type="submit" loading={createMut.isPending || updateMut.isPending}>
              {editingUser ? 'Modifier' : 'Créer'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDelete !== null}
        title="Supprimer l'utilisateur"
        message="Êtes-vous sûr de vouloir supprimer cet utilisateur ?"
        onConfirm={() => deleteMut.mutate()}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  )
}
