import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import { Sparkles, Mail, Lock, LogIn } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Card } from '@/components/common/Card'
import { login } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
})

type FormData = z.infer<typeof schema>

export function Login() {
  const { user, login: authLogin } = useAuth()
  const { addToast } = useToast()

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: 'admin@demo.com', password: 'admin' },
  })

  const mut = useMutation({
    mutationFn: ({ email, password }: FormData) => login(email, password),
    onSuccess: (res) => { authLogin(res.data.token, res.data.user); addToast('Connexion réussie !', 'success') },
    onError: () => addToast('Email ou mot de passe incorrect', 'error'),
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
          <p className="text-gray-500 mt-1">Connectez-vous à votre espace</p>
        </div>

        <Card className="shadow-xl shadow-gray-200/50">
          <form onSubmit={handleSubmit((d) => mut.mutate(d))} className="space-y-5">
            <Input label="Email" type="email" {...register('email')} error={errors.email?.message} placeholder="admin@demo.com" />
            <Input label="Mot de passe" type="password" {...register('password')} error={errors.password?.message} placeholder="••••••" />
            <Button type="submit" className="w-full" size="lg" loading={mut.isPending}>
              <LogIn className="w-4 h-4 mr-2" /> Se connecter
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500">
              Pas encore de compte ?{' '}
              <a href="/register" className="text-indigo-600 font-medium hover:text-indigo-700">
                S'inscrire
              </a>
            </p>
          </div>

          <div className="mt-4 p-3 bg-indigo-50 rounded-lg">
            <p className="text-xs text-indigo-700 text-center">
              <strong>Demo :</strong> admin@demo.com / admin
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
