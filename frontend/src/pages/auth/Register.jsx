import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import ToastContainer from '../../components/ui/ToastContainer';
import useToast from '../../hooks/useToast';

export default function Register() {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm({ mode: 'onChange', defaultValues: { name: '', email: '', password: '', address: '' } });
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const { toasts, add, remove } = useToast();
  const password = watch('password');

  const onSubmit = async (values) => {
    setApiError('');
    setLoading(true);
    try {
      const response = await authRegister(values);
      add('Your account was created successfully.', 'success');
      const user = response.data?.user || response.user || response;
      if (user?.role === 'admin') return navigate('/admin/dashboard');
      if (user?.role === 'owner') return navigate('/owner/dashboard');
      return navigate('/dashboard');
    } catch (error) {
      const message = error?.response?.data?.message || error.message || 'Unable to create account. Please try again.';
      setApiError(message);
      add(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 gap-8 lg:grid-cols-[1.25fr_1fr]">
        <section className="flex flex-col justify-center rounded-[2rem] bg-[radial-gradient(circle_at_top_left,_rgba(124,58,237,0.25),_transparent_45%),linear-gradient(135deg,_#1f2937_0%,_#0f172a_100%)] p-12 text-slate-50 shadow-2xl ring-1 ring-white/10 sm:p-16">
          <div className="flex items-center gap-3 text-brand-200">
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 text-brand-100">
              <Sparkles size={28} />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-brand-100/80">Store Ratings</p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight">Create your workspace and start collecting reviews.</h1>
            </div>
          </div>

          <p className="mt-8 max-w-lg text-slate-300">Join teams, owners, and guests in one polished dashboard built for review workflows and store performance tracking.</p>

          <div className="mt-12 space-y-4">
            {[
              'Fast onboarding for new companies',
              'Secure user roles for admins and owners',
              'Detailed reporting and feedback streams',
            ].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <div className="mt-1 rounded-2xl bg-brand-500/20 p-3 text-brand-100">
                  <ShieldCheck size={18} />
                </div>
                <p className="text-sm leading-6 text-slate-300">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <main className="flex flex-col justify-center rounded-[2rem] bg-slate-50 px-8 py-12 text-slate-900 shadow-2xl ring-1 ring-slate-200/70 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700/50 sm:px-12">
          <div className="mb-8">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400">Register</p>
            <h2 className="mt-3 text-3xl font-semibold">Create your account</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Fill in your details to get started with the rating platform.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Name"
              name="name"
              placeholder="Your full name"
              error={errors.name?.message}
              register={register('name', { required: 'Name is required' })}
            />

            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              register={register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
              })}
            />

            <Input
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              error={errors.password?.message}
              register={register('password', { required: 'Password is required', minLength: { value: 8, message: 'Use at least 8 characters' } })}
              iconRight={
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              }
            />

            <Input
              label="Address"
              name="address"
              placeholder="Company or personal address (optional)"
              error={errors.address?.message}
              register={register('address')}
            />

            {apiError ? <p className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-200">{apiError}</p> : null}

            <Button type="submit" loading={loading} disabled={!isValid}>Create account</Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account? <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link>
          </p>
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={remove} />
    </div>
  );
}
