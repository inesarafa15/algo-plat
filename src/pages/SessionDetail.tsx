import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import type { Session, Task, Submission } from '@/types/database'
import Navbar from '@/components/Navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Plus, Copy, CheckCheck, ChevronRight, ClipboardList } from 'lucide-react'

type TaskWithSubmissions = Task & { submissions: Submission[] }

export default function SessionDetail() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuthStore()
  const [session, setSession] = useState<Session | null>(null)
  const [tasks, setTasks] = useState<TaskWithSubmissions[]>([])
  const [copied, setCopied] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDesc, setTaskDesc] = useState('')
  const [taskCode, setTaskCode] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id || !user) return
    supabase.from('sessions').select('*').eq('id', id).single()
      .then(({ data }) => setSession(data))

    loadTasks()
  }, [id, user])

  const loadTasks = async () => {
    if (!id) return
    const { data: taskRows } = await supabase
      .from('tasks')
      .select('*')
      .eq('session_id', id)
      .order('created_at', { ascending: true })

    if (!taskRows) return

    const taskIds = taskRows.map(t => t.id)
    const { data: subRows } = taskIds.length
      ? await supabase.from('submissions').select('*').in('task_id', taskIds)
      : { data: [] }

    setTasks(taskRows.map(t => ({
      ...t,
      submissions: (subRows ?? []).filter(s => s.task_id === t.id)
    })))
  }

  const copyCode = () => {
    if (!session) return
    navigator.clipboard.writeText(session.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id || !taskTitle.trim()) return
    setSaving(true)
    const { data, error } = await supabase
      .from('tasks')
      .insert({ session_id: id, title: taskTitle.trim(), description: taskDesc.trim() || null, starter_code: taskCode })
      .select()
      .single()
    setSaving(false)
    if (!error && data) {
      setTasks(prev => [...prev, { ...data, submissions: [] }])
      setTaskTitle(''); setTaskDesc(''); setTaskCode('')
      setDialogOpen(false)
    }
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
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-8">

        {/* Session header */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-bold text-foreground">{session.title}</h1>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 shrink-0">
                  <Plus className="w-4 h-4" />
                  Nouvelle tâche
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Créer une tâche</DialogTitle>
                </DialogHeader>
                <form onSubmit={createTask} className="space-y-4 mt-2">
                  <div className="space-y-1.5">
                    <Label>Titre</Label>
                    <Input placeholder="Ex: Calculer la factorielle" value={taskTitle}
                      onChange={e => setTaskTitle(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Consigne <span className="text-muted-foreground">(optionnel)</span></Label>
                    <Textarea placeholder="Décrivez ce que l'élève doit faire…" rows={3}
                      value={taskDesc} onChange={e => setTaskDesc(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Code de départ <span className="text-muted-foreground">(optionnel)</span></Label>
                    <Textarea
                      placeholder={"// Code fourni à l'élève\nx ← 0"}
                      rows={5}
                      value={taskCode}
                      onChange={e => setTaskCode(e.target.value)}
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)}>Annuler</Button>
                    <Button type="submit" disabled={saving}>{saving ? '…' : 'Créer la tâche'}</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Session code banner */}
          <div className="bg-primary/5 border border-primary/20 rounded-xl px-5 py-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Code à donner aux élèves</p>
              <p className="font-mono text-3xl font-bold text-primary tracking-widest">{session.code}</p>
            </div>
            <Button variant="outline" size="sm" onClick={copyCode} className="gap-2">
              {copied ? <CheckCheck className="w-4 h-4 text-secondary" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copié !' : 'Copier'}
            </Button>
          </div>
        </div>

        {/* Tasks */}
        <div className="space-y-4">
          {tasks.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>Aucune tâche. Créez-en une pour vos élèves.</p>
            </div>
          )}

          {tasks.map(task => (
            <Card key={task.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{task.title}</CardTitle>
                  <Badge variant="outline">
                    {task.submissions.length} soumission{task.submissions.length !== 1 ? 's' : ''}
                  </Badge>
                </div>
                {task.description && (
                  <p className="text-sm text-muted-foreground">{task.description}</p>
                )}
              </CardHeader>

              {task.submissions.length > 0 && (
                <CardContent className="pt-0 space-y-2">
                  {task.submissions.map(sub => (
                    <Link key={sub.id} to={`/correction/${sub.id}`}>
                      <div className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-muted/60 transition-colors border border-transparent hover:border-border">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-sm">{sub.student_name}</span>
                          {sub.grade
                            ? <Badge className="bg-secondary/20 text-secondary-foreground text-xs">{sub.grade}</Badge>
                            : <Badge variant="outline" className="text-xs text-muted-foreground">À corriger</Badge>
                          }
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </Link>
                  ))}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}
