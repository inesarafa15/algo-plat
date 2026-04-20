import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { Button } from '@/components/ui/button'
import { LogOut, LayoutDashboard, Code2 } from 'lucide-react'

export default function Navbar() {
  const { user, profile, signOut } = useAuthStore()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-bold text-primary text-lg tracking-tight">
          AlgoVisu
        </Link>

        <nav className="flex items-center gap-2">
          <Link to="/simulateur">
            <Button variant="ghost" size="sm" className="gap-1.5">
              <Code2 className="w-4 h-4" />
              Simulateur
            </Button>
          </Link>

          {user ? (
            <>
              <Link to="/dashboard">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <LayoutDashboard className="w-4 h-4" />
                  {profile?.full_name ?? 'Tableau de bord'}
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-1.5 text-muted-foreground">
                <LogOut className="w-4 h-4" />
                Déconnexion
              </Button>
            </>
          ) : (
            <Link to="/auth">
              <Button size="sm" variant="outline">Connexion enseignant</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
