import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useStudentStore } from '@/store/useStudentStore'
import Navbar from '@/components/Navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { BookOpen } from 'lucide-react'

export default function Rejoindre() {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const setStudent = useStudentStore(s => s.setStudent)
  const navigate = useNavigate()

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { data: session } = await supabase
      .from('sessions')
      .select('*')
      .eq('code', code.trim().toUpperCase())
      .eq('is_active', true)
      .single()

    setLoading(false)

    if (!session) {
      setError('Code de séance introuvable. Vérifiez avec votre enseignant.')
      return
    }

    setStudent(name.trim(), session.code)
    navigate(`/seance/${session.code}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex items-center justify-center px-4 py-20">
        <Card className="w-full max-w-sm shadow-elegant">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-secondary" />
            </div>
            <CardTitle>Rejoindre une séance</CardTitle>
            <CardDescription>Entrez le code donné par votre enseignant</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleJoin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="code">Code de séance</Label>
                <Input
                  id="code"
                  placeholder="ABC123"
                  value={code}
                  onChange={e => setCode(e.target.value.toUpperCase())}
                  className="font-mono text-center text-lg tracking-widest uppercase"
                  maxLength={6}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="name">Votre prénom et nom</Label>
                <Input
                  id="name"
                  placeholder="Léa Martin"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">{error}</p>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Vérification…' : 'Rejoindre'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
