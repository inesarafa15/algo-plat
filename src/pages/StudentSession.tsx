import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useStudentStore } from '@/store/useStudentStore'
import type { Session, Task, Submission } from '@/types/database'
import Navbar from '@/components/Navbar'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChevronRight, ClipboardList, LogOut } from 'lucide-react'

export default function StudentSession() {
  const { code } = useParams<{ code: string }>()
  const navigate = useNavigate()
  const { name, sessionCode, clear } = useStudentStore()
  const [session, setSession] = useState<Session | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])

  useEffect(() => {
    if (!code) return
    if (!name || sessionCode !== code) {
      navigate('/rejoindre')
      return
    }

    loadData(code)
  }, [code, name, sessionCode])

  const loadData = async (sessionCode: string) => {
    const { data: sess } = await supabase.from('sessions').select('*').eq('code', sessionCode).single()
    if (!sess) return
    setSession(sess)

    const { data: taskRows } = await supabase
      .from('tasks')
      .select('*')
      .eq('session_id', sess.id)
      .order('created_at', { ascending: true })

    setTasks(taskRows ?? [])

    if (name && taskRows?.length) {
      const { data: subRows } = await supabase
        .from('submissions')
        .select('*')
        .in('task_id', taskRows.map(t => t.id))
        .eq('student_name', name)

      setSubmissions(subRows ?? [])
    }
  }

  const leave = () => {
    clear()
    navigate('/')
  }

  if (!session) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex items-center justify-center h-64 text-muted-foreground">Chargement…</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-10 space-y-6">

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">{session.title}</h1>
            <p className="text-muted-foreground mt-1">Bonjour <span className="font-medium text-foreground">{name}</span> !</p>
          </div>
          <Button variant="ghost" size="sm" onClick={leave} className="gap-1.5 text-muted-foreground">
            <LogOut className="w-4 h-4" />
            Quitter
          </Button>
        </div>

        <div className="space-y-3">
          {tasks.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>Aucune tâche pour l'instant.<br />Votre enseignant en ajoutera bientôt.</p>
            </div>
          )}

          {tasks.map(task => {
            const sub = submissions.find(s => s.task_id === task.id)
            return (
              <Link key={task.id} to={`/seance/${code}/tache/${task.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardHeader className="py-4 px-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CardTitle className="text-base">{task.title}</CardTitle>
                        {sub ? (
                          sub.grade
                            ? <Badge className="bg-secondary/20 text-secondary-foreground text-xs">{sub.grade}</Badge>
                            : <Badge variant="secondary" className="text-xs">Soumis</Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs text-muted-foreground">À faire</Badge>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                    {task.description && (
                      <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                    )}
                  </CardHeader>
                </Card>
              </Link>
            )
          })}
        </div>
      </main>
    </div>
  )
}
