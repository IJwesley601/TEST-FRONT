'use client';

import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [nom_complet, setNomComplet] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [province, setProvince] = useState('');
  const [localite, setLocalite] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'major' | 'infirmière'>('infirmière');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (!role) {
      setError('Veuillez sélectionner un rôle');
      return;
    }

    setLoading(true);

    try {
      await register({ username, password, nom_complet, email, province, localite, telephone, role });
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const provinces = [
    'Analamanga',
    'Vakinankaratra',
    'Itasy',
    'Bongolava',
    'Haute Matsiatra',
    'Amoron\'i Mania',
    'Vatovavy-Fitovinany',
    'Ihorombe',
    'Atsimo-Atsinanana',
    'Atsinanana',
    'Analanjirofo',
    'Alaotra-Mangoro',
    'Boeny',
    'Sofia',
    'Betsiboka',
    'Melaky',
    'Atsimo-Andrefana',
    'Androy',
    'Anosy',
    'Menabe',
    'Diana',
    'Sava',
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-card p-4">
      <Card className="w-full max-w-md border-accent/20">
        <CardHeader className="space-y-2">
          <div className="flex items-center justify-center mb-4">
            <div className="text-4xl font-serif font-bold text-accent">SAA</div>
          </div>
          <CardTitle className="text-2xl text-center">Créer un compte</CardTitle>
          <CardDescription className="text-center">
            Rejoignez notre système de gestion hospitalière
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded bg-red-500/10 text-red-500">
                <AlertCircle size={16} />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Nom d&apos;utilisateur</label>
              <Input
                type="text"
                placeholder="aina.mahery"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
                className="bg-card border-border"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Nom complet</label>
              <Input
                type="text"
                placeholder="Aina Mahery Valimbavaka"
                value={nom_complet}
                onChange={(e) => setNomComplet(e.target.value)}
                required
                disabled={loading}
                className="bg-card border-border"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email</label>
              <Input
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="bg-card border-border"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Téléphone</label>
              <Input
                type="tel"
                placeholder="+26134..."
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                required
                disabled={loading}
                className="bg-card border-border"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Province</label>
              <Select value={province} onValueChange={setProvince} disabled={loading}>
                <SelectTrigger className="bg-card border-border">
                  <SelectValue placeholder="Sélectionner une province" />
                </SelectTrigger>
                <SelectContent>
                  {provinces.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Localité</label>
              <Input
                type="text"
                placeholder="Antananarivo"
                value={localite}
                onChange={(e) => setLocalite(e.target.value)}
                required
                disabled={loading}
                className="bg-card border-border"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Mot de passe</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="bg-card border-border"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Rôle</label>
              <Select value={role} onValueChange={(value) => setRole(value as 'major' | 'infirmière')} disabled={loading}>
                <SelectTrigger className="bg-card border-border">
                  <SelectValue placeholder="Sélectionner votre rôle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="major">Major (Chef de Centre)</SelectItem>
                  <SelectItem value="infirmière">Infirmière</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Confirmer le mot de passe
              </label>
              <Input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
                className="bg-card border-border"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {loading ? 'Création en cours...' : 'Créer un compte'}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm text-muted-foreground">
            Déjà inscrit?{' '}
            <Link href="/login" className="text-accent hover:underline">
              Se connecter
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
