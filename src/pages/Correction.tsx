import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import type { Submission, Task } from '@/types/database'
import Navbar from '@/components/Navbar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { encodeCode } from '@/lib/share'
import { ExternalLink, Save, ArrowLeft } from 'lucide-react'

export default function Correction() {
  const { submissionId } = useParams<{ submissionId: string }>()
  const navigate = useNavigate()
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [task, setTask] = useState<Task | null>(null)
  const [grade, setGrade] = useState('')
  const [feedback, setFeedback] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!submissionId) return
    supabase.from('submissions').select('*').eq('id', submissionId).single()
      .then(({ data }) => {
        if (!data) return
        setSubmission(data)
        setGrade(data.grade ?? '')
        setFeedback(data.feedback ?? '')
        supabase.from('tasks').select('*').eq('id', data.task_id).single()
          .then(({ data: t }) => setTask(t))
      })
  }, [submissionId])

  const openInSimulator = () => {
    if (!submission) return
    const encoded = encodeCode(submission.code)
    window.open(`/simulateur?c=${encoded}`, '_blank')
  }

  const save = async () => {
    if (!submissionId) return
    setSaving(true)
    await supabase
      .from('submissions')
      .update({ grade: grade || null, feedback: feedback || null, corrected_at: new Date().toISOString() })
      .eq('id', submissionId)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!submission || !task) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex items-center justify-center h-64 text-muted-foreground">Chargement…</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1.5">
            <ArrowLeft className="w-4 h-4" />
            Retour
          </Button>
        </div>

        <div>
          <h1 className="text-xl font-bold text-foreground">Correction — {submission.student_name}</h1>
          <p className="text-muted-foreground mt-1">Tâche : <span className="font-medium text-foreground">{task.title}</span></p>
        </div>

        {/* Student code */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Code soumis
              </CardTitle>
              <Button variant="outline" size="sm" onClick={openInSimulator} className="gap-2">
                <ExternalLink className="w-3.5 h-3.5" />
                Tester dans le simulateur
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <pre className="bg-[hsl(var(--console-bg))] text-[hsl(var(--console-fg))] rounded-lg p-4 text-sm font-mono whitespace-pre-wrap overflow-auto max-h-72">
              {submission.code || <span className="opacity-40">(vide)</span>}
            </pre>
          </CardContent>
        </Card>

        {/* Grade & feedback */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Évaluation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Note / Appréciation</Label>
              <div className="flex gap-2 flex-wrap">
                {['Très bien', 'Bien', 'Assez bien', 'À revoir'].map(v => (
                  <Badge
                    key={v}
                    variant={grade === v ? 'default' : 'outline'}
                    className="cursor-pointer select-none"
                    onClick={() => setGrade(grade === v ? '' : v)}
                  >
                    {v}
                  </Badge>
                ))}
              </div>
              <Input
                placeholder="Ou saisissez une note libre (ex: 15/20)"
                value={grade}
                onChange={e => setGrade(e.target.value)}
                className="mt-2"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Commentaire</Label>
              <Textarea
                placeholder="Bravo pour… Attention à… Pour améliorer…"
                rows={4}
                value={feedback}
                onChange={e => setFeedback(e.target.value)}
              />
            </div>

            <Button onClick={save} disabled={saving} className="gap-2 w-full">
              <Save className="w-4 h-4" />
              {saving ? 'Enregistrement…' : saved ? 'Enregistré ✓' : 'Enregistrer la correction'}
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
