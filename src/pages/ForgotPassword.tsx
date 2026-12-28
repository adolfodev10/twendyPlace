import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../services/firebase';
import toast from 'react-hot-toast';
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Fingerprint,
  LockIcon,
} from 'lucide-react';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError('Introduz o teu email');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Por favor, insira um email válido');
      return;
    }

    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setSent(true);
      toast.success('Email de recuperação enviado!');
    } catch (err: any) {
      switch (err.code) {
        case 'auth/user-not-found':
          setError('Não existe conta com esse email');
          break;
        case 'auth/invalid-email':
          setError('Email inválido');
          break;
        case 'auth/too-many-requests':
          setError('Demasiadas tentativas. Tenta mais tarde.');
          break;
        case 'auth/network-request-failed':
          setError('Sem ligação à internet');
          break;
        default:
          setError('Erro ao enviar email. Tenta novamente.');
      }
      toast.error('Não foi possível enviar o email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/40 flex items-stretch">
      {/* LADO ESQUERDO — BRANDING */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-blue-500/30 rounded-full blur-3xl" />
          <div className="absolute top-1/3 -right-32 w-[400px] h-[400px] bg-indigo-500/30 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-3xl" />
        </div>

        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative flex flex-col justify-between p-12 xl:p-16 w-full">
          <Link to="/" className="flex items-center gap-3 group w-fit">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform duration-300">
              <span className="text-white font-bold text-xl">T</span>
            </div>
            <div>
              <p className="text-white font-bold text-lg tracking-tight">
                Twendy Create
              </p>
              <p className="text-blue-200/60 text-xs">Painel Profissional</p>
            </div>
          </Link>

          <div className="max-w-md">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span className="text-xs font-semibold text-blue-100 tracking-wide">
                RECUPERAÇÃO DE ACESSO
              </span>
            </div>

            <h1 className="text-3xl xl:text-4xl font-bold text-white leading-tight tracking-tight">
              Recupere o acesso à sua{' '}
              <span className="bg-gradient-to-r from-blue-300 via-indigo-300 to-purple-300 bg-clip-text text-transparent">
                conta
              </span>
            </h1>

            <p className="mt-4 text-blue-100/70 text-sm xl:text-base leading-relaxed">
              Enviaremos um link seguro para o seu email para definir uma nova
              senha.
            </p>

            <div className="mt-10 space-y-3">
              {[
                {
                  icon: ShieldCheck,
                  text: 'Link de recuperação seguro e temporário',
                },
                {
                  icon: Fingerprint,
                  text: 'Apenas o titular do email pode redefinir',
                },
                {
                  icon: LockIcon,
                  text: 'A senha antiga deixa de funcionar imediatamente',
                },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                    <item.icon className="w-4 h-4 text-blue-200" />
                  </div>
                  <p className="text-sm text-blue-100/80">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-blue-200/50">
            <p>© {new Date().getFullYear()} Twendy Create.</p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Sistema online</span>
            </div>
          </div>
        </div>
      </div>

      {/* LADO DIREITO — FORMULÁRIO */}
      <div className="flex-1 flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-center mb-6">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-200">
                <span className="text-white font-bold text-xl">T</span>
              </div>
              <div>
                <p className="text-slate-900 font-bold text-lg tracking-tight">
                  Twendy Create
                </p>
                <p className="text-slate-500 text-xs">Painel Profissional</p>
              </div>
            </Link>
          </div>

          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 via-indigo-500/20 to-purple-500/20 rounded-3xl blur-2xl" />

            <div className="relative bg-white/80 backdrop-blur-xl rounded-3xl border border-slate-200/70 shadow-xl shadow-slate-200/50 p-7 sm:p-9">
              <Link
                to="/login"
                className="group inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors mb-5"
              >
                <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                Voltar para o login
              </Link>

              {sent ? (
                <div className="text-center py-4">
                  <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-200 mb-5">
                    <CheckCircle2 className="w-8 h-8 text-white" />
                  </div>

                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                    Email enviado!
                  </h2>
                  <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                    Se existir uma conta com{' '}
                    <span className="font-semibold text-slate-700">{email}</span>
                    , receberá um link para redefinir a senha.
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    Verifique também a pasta de spam. O link expira em 1 hora.
                  </p>

                  <div className="mt-7 flex flex-col gap-3">
                    <button
                      onClick={() => {
                        setSent(false);
                        setEmail('');
                      }}
                      className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-300 transition-all"
                    >
                      Enviar para outro email
                    </button>

                    <Link
                      to="/login"
                      className="w-full py-3 px-4 rounded-xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all text-center"
                    >
                      Voltar para o login
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-7">
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                      Esqueceu a senha?
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500">
                      Introduza o seu email para receber o link de recuperação
                    </p>
                  </div>

                  {error && (
                    <div className="mb-5 p-4 rounded-2xl bg-gradient-to-br from-red-50 to-rose-50 border border-red-200/70 flex items-start gap-3">
                      <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-sm shadow-red-200">
                        <AlertCircle className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-red-800">
                          Não foi possível enviar
                        </p>
                        <p className="text-xs text-red-600 mt-0.5">{error}</p>
                      </div>
                    </div>
                  )}

                  <form className="space-y-5" onSubmit={handleSubmit}>
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-[11px] font-bold text-slate-700 mb-1.5 tracking-wider uppercase"
                      >
                        Email
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Mail className="h-4 w-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                        </div>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="block w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white/60 text-slate-900 placeholder-slate-400 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder="seu@email.com"
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="group relative w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-300 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:ring-offset-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-lg"
                    >
                      {loading ? (
                        <>
                          <svg
                            className="animate-spin h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          Enviando...
                        </>
                      ) : (
                        <>
                          Enviar link de recuperação
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                        </>
                      )}
                    </button>

                    <p className="text-center text-sm text-slate-600">
                      Lembrou-se da senha?{' '}
                      <Link
                        to="/login"
                        className="font-bold text-blue-600 hover:text-blue-700 hover:underline underline-offset-2 transition-all"
                      >
                        Entrar
                      </Link>
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Conexão segura e criptografada</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;