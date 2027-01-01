'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Cookies from 'js-cookie';
import Swal from 'sweetalert2';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';

const Login = () => {
  const [usernameOrEmail, setUsernameOrEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [touched, setTouched] = useState<{ usernameOrEmail: boolean; password: boolean }>({
    usernameOrEmail: false,
    password: false,
  });
  const usernameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    usernameInputRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: usernameOrEmail, password }),
      });

      const res = await response.json();

      if (!response.ok) {
        const msg = res.message || "Échec de l'authentification. Veuillez vérifier vos identifiants.";
        Swal.fire({
          title: res.error || 'Erreur',
          text: msg,
          icon: 'error',
          position: 'top-end',
          toast: true,
          showConfirmButton: false,
          timer: 7000,
          timerProgressBar: true,
          showCloseButton: true,
          width: '400px',
        });
        setErrorMessage(msg);
      } else {
        const { userId, token, roleName } = res;

        Cookies.set('managerToken', token, {
          secure: typeof window !== 'undefined' && window.location.protocol === 'https:',
          sameSite: 'Strict',
        });

        localStorage.setItem('managerId', userId);
        localStorage.setItem('userRole', roleName);

        window.location.href = roleName === 'scanner' ? '/scan' : '/dashboard';
      }
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : "Une erreur s'est produite, veuillez réessayer.";
      Swal.fire({
        title: 'Erreur',
        text: msg,
        icon: 'error',
        position: 'top-end',
        toast: true,
        showConfirmButton: false,
        timer: 7000,
        timerProgressBar: true,
        showCloseButton: true,
        width: '400px',
      });
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    if (touched.usernameOrEmail && !usernameOrEmail) {
      return 'Veuillez entrer un identifiant.';
    }
    if (touched.password && !password) {
      return 'Veuillez entrer un mot de passe.';
    }
    return '';
  };

  const validationMessage = validateForm();

  return (
    <div className="min-h-screen bg-[#FAFAF9] grid grid-cols-1 lg:grid-cols-12 pt-16 lg:pt-[72px]">
      {/* Left Editorial Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#0A0A0B] text-white relative overflow-hidden flex-col justify-between p-10 xl:p-14 border-r border-white/10">
        <div
          className="pointer-events-none absolute -top-32 -left-24 w-96 h-96 rounded-full bg-orange-500/20 blur-[130px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-[#1d4f96]/25 blur-[130px]"
          aria-hidden="true"
        />

        {/* Top Brand + Back Link */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <img
              src="/logo.png"
              alt="Fazio Prod"
              className="w-10 h-10 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-display font-extrabold text-xl tracking-tight text-white">
              Fazio<span className="text-orange-500">Prod</span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour au site</span>
          </Link>
        </div>

        {/* Center Editorial Copy */}
        <div className="relative z-10 space-y-5 max-w-md">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/90">
            <ShieldCheck className="w-3.5 h-3.5 text-orange-400" />
            <span>Administration</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl xl:text-5xl tracking-tight leading-[1.08]">
            Pilotez vos <span className="text-orange-500">événements</span> en toute simplicité.
          </h1>

          <p className="text-sm xl:text-base text-white/70 leading-relaxed">
            Gérez vos émissions, tournois, nominés, classements en direct et espaces publicitaires depuis une interface centralisée.
          </p>
        </div>

        {/* Bottom Copyright */}
        <div className="relative z-10 text-xs text-white/45">
          © {new Date().getFullYear()} Fazio Prod — Accès réservé aux administrateurs.
        </div>
      </div>

      {/* Right Login Form Area */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center p-4 sm:p-8 lg:p-12">
        {/* Mobile Header */}
        <div className="lg:hidden w-full max-w-md flex items-center justify-between mb-6">
          <Link href="/" className="inline-flex items-center gap-2">
            <img src="/logo.png" alt="Fazio Prod" className="w-9 h-9 object-contain" />
            <span className="font-display font-extrabold text-lg text-[#101828]">
              Fazio<span className="text-orange-500">Prod</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475467] hover:text-[#101828]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour</span>
          </Link>
        </div>

        <motion.div
          className="bg-white rounded-2xl border border-[#E4E7EC] shadow-[0_16px_40px_-16px_rgba(16,24,40,0.1)] max-w-md w-full p-6 sm:p-9 space-y-6"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="space-y-1.5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-orange-600">
              Espace Administrateur
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#101828] tracking-tight">
              Connexion
            </h2>
            <p className="text-sm text-[#667085]">
              Entrez vos identifiants pour accéder au tableau de bord.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="usernameOrEmail" className="block text-xs font-semibold uppercase tracking-wider text-[#344054]">
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={usernameInputRef}
                  type="email"
                  id="usernameOrEmail"
                  value={usernameOrEmail}
                  placeholder="admin@fazioprod.com"
                  onChange={(e) => {
                    setUsernameOrEmail(e.target.value);
                    setTouched((prev) => ({ ...prev, usernameOrEmail: true }));
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, usernameOrEmail: true }))}
                  className="w-full pl-10 pr-4 py-3 bg-[#F9FAFB] border border-[#E4E7EC] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:bg-white focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all"
                  aria-label="Adresse e-mail"
                  aria-describedby={validationMessage || errorMessage ? 'form-error' : undefined}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-[#344054]">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  placeholder="••••••••"
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setTouched((prev) => ({ ...prev, password: true }));
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  className="w-full pl-10 pr-11 py-3 bg-[#F9FAFB] border border-[#E4E7EC] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:bg-white focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all"
                  aria-label="Mot de passe"
                  aria-describedby={validationMessage || errorMessage ? 'form-error' : undefined}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#667085] hover:text-[#101828] transition-colors"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error Alert */}
            {(validationMessage || errorMessage) && (
              <div
                id="form-error"
                role="alert"
                className="p-3 rounded-xl bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] text-xs font-medium text-center"
              >
                {validationMessage || errorMessage}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              aria-label="Se connecter"
              className="w-full inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm py-3.5 rounded-xl shadow-lg shadow-orange-500/20 transition-all duration-200 active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Connexion en cours...</span>
                </>
              ) : (
                <>
                  <span>Se connecter</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
