import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { Navigate, useNavigate } from 'react-router-dom'
import { Sparkles, Mail, Lock, User, UserPlus } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Card } from '@/components/common/Card'
import { register as registerApi } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'

const schema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
  role: z.enum(['agent', 'manager', 'admin']),
})

type FormData = z.infer<typeof schema>

export function Register() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'agent' },
  })

  const mut = useMutation({
    mutationFn: (data: FormData) => registerApi(data),
    onSuccess: () => { addToast('Compte créé ! Connectez-vous.', 'success'); navigate('/login') },
    onError: () => addToast('Erreur lors de l\'inscription', 'error'),
  })

  if (user) return <Navigate to="/" replace />

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-200">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">WolizBot CRM</h1>
          <p className="text-gray-500 mt-1">Créez votre compte</p>
        </div>

        <Card className="shadow-xl shadow-gray-200/50">
          <form onSubmit={handleSubmit((d) => mut.mutate(d))} className="space-y-4">
            <Input label="Nom complet" {...register('name')} error={errors.name?.message} placeholder="Jean Dupont" />
            <Input label="Email" type="email" {...register('email')} error={errors.email?.message} placeholder="jean@demo.com" />
            <Input label="Mot de passe" type="password" {...register('password')} error={errors.password?.message} placeholder="••••••" />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
              <select {...register('role')} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none">
                <option value="agent">Agent</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <Button type="submit" className="w-full" size="lg" loading={mut.isPending}>
              <UserPlus className="w-4 h-4 mr-2" /> S'inscrire
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500">
              Déjà un compte ?{' '}
              <a href="/login" className="text-indigo-600 font-medium hover:text-indigo-700">
                Se connecter
              </a>
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
