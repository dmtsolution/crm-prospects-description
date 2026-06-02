import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { createLead, updateLead } from '@/services/api'
import { useToast } from '@/context/ToastContext'
import { LEAD_STATUSES } from '@/utils/constants'
import type { Lead, LeadStatus } from '@/types'

const schema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  company: z.string().min(1, 'La société est requise'),
  email: z.string().email('Email invalide'),
  phone: z.string().min(8, 'Téléphone invalide'),
  status: z.enum(['inbox', 'followup', 'qualified', 'converted']),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  lead?: Lead | null
  onClose: () => void
  onSuccess: () => void
}

export function LeadForm({ lead, onClose, onSuccess }: Props) {
  const { addToast } = useToast()
  const qc = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: lead
      ? { name: lead.name, company: lead.company, email: lead.email, phone: lead.phone, status: lead.status, notes: lead.notes }
      : { status: 'inbox' },
  })

  const mut = useMutation({
    mutationFn: (data: FormData) => (lead ? updateLead(lead.id, data) : createLead(data)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); addToast(lead ? 'Prospect modifié' : 'Prospect créé', 'success'); onSuccess() },
    onError: () => addToast('Erreur lors de l\'enregistrement', 'error'),
  })

  return (
    <form onSubmit={handleSubmit((d) => mut.mutate(d))} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Nom complet" {...register('name')} error={errors.name?.message} placeholder="Jean Dupont" />
        <Input label="Société" {...register('company')} error={errors.company?.message} placeholder="Acme Corp" />
        <Input label="Email" type="email" {...register('email')} error={errors.email?.message} placeholder="jean@acme.com" />
        <Input label="Téléphone" {...register('phone')} error={errors.phone?.message} placeholder="06 12 34 56 78" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
        <select {...register('status')} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none">
          {LEAD_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea {...register('notes')} rows={3} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" placeholder="Notes supplémentaires..." />
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
        <Button type="submit" loading={mut.isPending}>{lead ? 'Modifier' : 'Créer'}</Button>
      </div>
    </form>
  )
}
