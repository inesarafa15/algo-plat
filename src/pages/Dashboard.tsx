import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { supabase } from '@/lib/supabase'
import type { Session } from '@/types/database'
import Navbar from '@/components/Navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, ChevronRight, Users } from 'lucide-react'

function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export default function Dashboard() {
  const { user, profile } = useAuthStore()
  const [sessions, setSessions] = useState<Session[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [creating, setCreating] = useState(false)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    if (!user) return
    supabase
      .from('sessions')
      .select('*')
      .eq('teacher_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setSessions(data ?? []))
  }, [user])

  const createSession = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !newTitle.trim()) return
    setCreating(true)

    const { data, error } = await supabase
      .from('sessions')
      .insert({ title: newTitle.trim(), code: generateCode(), teacher_id: user.id })
      .select()
      .single()

    setCreating(false)
    if (!error && data) {
      setSessions(prev => [data, ...prev])
      setNewTitle('')
      setShowForm(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Bonjour, {profile?.full_name} 👋</h1>
            <p className="text-muted-foreground mt-1">Gérez vos séances de cours</p>
          </div>
          <Button onClick={() => setShowForm(v => !v)} className="gap-2">
            <Plus className="w-4 h-4" />
            Nouvelle séance
          </Button>
        </div>

        {showForm && (
          <Card className="border-primary/30">
            <CardContent className="pt-6">
              <form onSubmit={createSession} className="flex gap-3">
                <Input
                  placeholder="Titre de la séance (ex: Boucles – Terminale)"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  required
                  autoFocus
                />
                <Button type="submit" disabled={creating}>
                  {creating ? '…' : 'Créer'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                  Annuler
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          {sessions.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>Aucune séance pour l'instant.<br />Créez-en une pour commencer.</p>
            </div>
          )}

          {sessions.map(session => (
            <Link key={session.id} to={`/session/${session.id}`}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardHeader className="py-4 px-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <CardTitle className="text-base font-semibold truncate">{session.title}</CardTitle>
                      {!session.is_active && (
                        <Badge variant="outline" className="text-muted-foreground shrink-0">Terminée</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="text-[10px] text-muted-foreground leading-none mb-1">Code élèves</p>
                        <p className="font-mono font-bold text-primary tracking-widest text-sm">{session.code}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
