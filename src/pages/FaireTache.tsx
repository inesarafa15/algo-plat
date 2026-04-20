import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useStudentStore } from '@/store/useStudentStore'
import { useSimulateurStore } from '@/store/useSimulateurStore'
import type { Task, Submission } from '@/types/database'
import { CodeEditor } from '@/components/simulator/CodeEditor'
import { Console } from '@/components/simulator/Console'
import { VariablesPanel } from '@/components/simulator/VariablesPanel'
import { TracePanel } from '@/components/simulator/TracePanel'
import { Toolbar } from '@/components/simulator/Toolbar'
import { InputModal } from '@/components/simulator/InputModal'
import { StatusBanner } from '@/components/simulator/StatusBanner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Send, CheckCircle } from 'lucide-react'

export default function FaireTache() {
  const { code, taskId } = useParams<{ code: string; taskId: string }>()
  const navigate = useNavigate()
  const { name, sessionCode } = useStudentStore()
  const { code: editorCode, state, parseError, vitesse, setCode, setVitesse, reinitialiser, pas, lancer, pause, fournirEntree } = useSimulateurStore()

  const [task, setTask] = useState<Task | null>(null)
  const [existingSub, setExistingSub] = useState<Submission | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (!name || sessionCode !== code) {
      navigate('/rejoindre')
      return
    }
    if (!taskId) return

    const load = async () => {
      const { data: t } = await supabase.from('tasks').select('*').eq('id', taskId).single()
      if (!t) return
      setTask(t)

      const { data: sub } = await supabase
        .from('submissions')
        .select('*')
        .eq('task_id', taskId)
        .eq('student_name', name)
        .maybeSingle()

      if (sub) {
        setExistingSub(sub)
        setCode(sub.code)
      } else {
        setCode(t.starter_code || '')
      }
    }

    load()
  }, [taskId, code, name, sessionCode])

  const submit = async () => {
    if (!taskId || !name || !code) return
    setSubmitting(true)

    if (existingSub) {
      await supabase
        .from('submissions')
        .update({ code: editorCode, submitted_at: new Date().toISOString() })
        .eq('id', existingSub.id)
    } else {
      await supabase.from('submissions').insert({
        task_id: taskId,
        session_code: code,
        student_name: name,
        code: editorCode,
      })
    }

    setSubmitting(false)
    setSubmitted(true)
    setTimeout(() => navigate(`/seance/${code}`), 1500)
  }

  const errorLine = state?.error?.line ?? parseError?.line
  const currentLine = state?.currentLine
  const error = state?.error ?? parseError ?? undefined

  if (!task) return (
    <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">
      Chargement…
    </div>
  )

  return (
    <div className="flex h-screen flex-col" style={{ background: 'var(--gradient-hero)' }}>
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border bg-card/80 px-4 py-3 backdrop-blur shrink-0">
        <Link to={`/seance/${code}`} className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Retour aux tâches
        </Link>

        <div className="flex items-center gap-3 min-w-0">
          <h1 className="font-semibold truncate">{task.title}</h1>
          {existingSub?.grade && (
            <Badge className="bg-secondary/20 text-secondary-foreground shrink-0">{existingSub.grade}</Badge>
          )}
        </div>

        <Button
          onClick={submit}
          disabled={submitting || submitted}
          size="sm"
          className="gap-2 shrink-0"
        >
          {submitted
            ? <><CheckCircle className="w-4 h-4" /> Soumis !</>
            : submitting
              ? 'Envoi…'
              : <><Send className="w-4 h-4" /> {existingSub ? 'Resoumettre' : 'Soumettre'}</>
          }
        </Button>
      </header>

      {/* Task description */}
      {task.description && (
        <div className="shrink-0 border-b border-border bg-muted/40 px-4 py-2.5">
          <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Consigne : </span>{task.description}</p>
        </div>
      )}

      {/* Correction feedback */}
      {existingSub?.feedback && (
        <div className="shrink-0 border-b border-border bg-secondary/5 px-4 py-2.5">
          <p className="text-sm"><span className="font-medium text-secondary">Commentaire de l'enseignant : </span>{existingSub.feedback}</p>
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 overflow-hidden p-3">
        <Toolbar
          status={state?.status ?? 'idle'}
          onRun={lancer}
          onPause={pause}
          onStep={pas}
          onReset={reinitialiser}
          onLoadExample={(c) => setCode(c)}
          vitesse={vitesse}
          setVitesse={setVitesse}
          code={editorCode}
        />

        {error && <StatusBanner error={error} status={state?.status ?? 'idle'} />}
        {!error && state?.status === 'done' && <StatusBanner status="done" />}

        <div className="grid flex-1 grid-cols-1 gap-3 overflow-hidden lg:grid-cols-12">
          <div className="lg:col-span-5 h-full overflow-hidden">
            <CodeEditor
              value={editorCode}
              onChange={setCode}
              currentLine={currentLine}
              errorLine={errorLine}
            />
          </div>
          <div className="lg:col-span-4 flex h-full flex-col gap-3 overflow-hidden">
            <div className="h-1/2 min-h-0">
              <Console entries={state?.output ?? []} />
            </div>
            <div className="h-1/2 min-h-0">
              <TracePanel entries={state?.trace ?? []} />
            </div>
          </div>
          <div className="lg:col-span-3 h-full overflow-hidden">
            <VariablesPanel variables={state?.variables ?? {}} lastUpdated={state?.lastUpdatedVar} />
          </div>
        </div>
      </div>

      <InputModal
        varName={state?.status === 'awaiting_input' ? state.pendingInput?.varName : undefined}
        onSubmit={fournirEntree}
      />
    </div>
  )
}
