import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { changePassword, updateProfile } from '../../api/endpoints';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import ToastContainer from '../../components/ui/ToastContainer';
import useToast from '../../hooks/useToast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { toasts, add, remove } = useToast();
  const [theme, setTheme] = useState(() => document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const profileForm = useForm({ defaultValues: { name: user?.name || '', email: user?.email || '', address: user?.address || '' } });
  const passwordForm = useForm({ defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } });

  useEffect(() => {
    profileForm.reset({ name: user?.name || '', email: user?.email || '', address: user?.address || '' });
  }, [user]);

  const handleThemeToggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    localStorage.setItem('theme', next);
    add(`Switched to ${next} mode.`, 'success');
  };

  const saveProfile = async (values) => {
    setSavingProfile(true);
    try {
      await updateProfile(values);
      updateUser(values);
      add('Profile updated successfully.', 'success');
    } catch (err) {
      add(err?.response?.data?.message || err.message || 'Unable to save profile changes.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const updatePassword = async (values) => {
    if (values.newPassword !== values.confirmPassword) {
      return add('New password and confirmation must match.', 'warning');
    }
    setChangingPassword(true);
    try {
      await changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      add('Password changed successfully.', 'success');
      passwordForm.reset({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      add(err?.response?.data?.message || err.message || 'Unable to change your password.', 'error');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <DashboardLayout title="Profile settings">
      <div className="grid gap-6 xl:grid-cols-[0.95fr_0.75fr]">
        <section className="space-y-6">
          <Card>
            <div className="space-y-4 p-6">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-brand-600">Your profile</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">Account details</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Name</p>
                  <p className="mt-2 font-semibold text-slate-900 dark:text-slate-100">{user?.name || '-'}</p>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Email</p>
                  <p className="mt-2 font-semibold text-slate-900 dark:text-slate-100">{user?.email || '-'}</p>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Role</p>
                  <p className="mt-2 font-semibold text-slate-900 dark:text-slate-100">{user?.role || '-'}</p>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Member since</p>
                  <p className="mt-2 font-semibold text-slate-900 dark:text-slate-100">{new Date(user?.created_at || user?.createdAt || Date.now()).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-4 p-6">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-slate-900 dark:text-slate-100">Edit profile</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Update your display name, address, or email at any time.</p>
              </div>
              <form onSubmit={profileForm.handleSubmit(saveProfile)} className="space-y-4">
                <Input label="Name" name="name" error={profileForm.formState.errors.name?.message} register={profileForm.register('name', { required: 'Name is required' })} />
                <Input label="Email" name="email" type="email" error={profileForm.formState.errors.email?.message} register={profileForm.register('email', { required: 'Email is required' })} />
                <Input label="Address" name="address" error={profileForm.formState.errors.address?.message} register={profileForm.register('address')} />
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="secondary" type="button" onClick={() => profileForm.reset({ name: user?.name, email: user?.email, address: user?.address })}>Reset</Button>
                  <Button type="submit" loading={savingProfile}>Save profile</Button>
                </div>
              </form>
            </div>
          </Card>

          <Card>
            <div className="space-y-4 p-6">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-slate-900 dark:text-slate-100">Change password</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Keep your account secure with a new password.</p>
              </div>
              <form onSubmit={passwordForm.handleSubmit(updatePassword)} className="space-y-4">
                <Input label="Current password" name="currentPassword" type="password" error={passwordForm.formState.errors.currentPassword?.message} register={passwordForm.register('currentPassword', { required: 'Current password is required' })} />
                <Input label="New password" name="newPassword" type="password" error={passwordForm.formState.errors.newPassword?.message} register={passwordForm.register('newPassword', { required: 'New password is required', minLength: { value: 8, message: 'Use at least 8 characters' } })} />
                <Input label="Confirm password" name="confirmPassword" type="password" error={passwordForm.formState.errors.confirmPassword?.message} register={passwordForm.register('confirmPassword', { required: 'Confirm your new password' })} />
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="secondary" type="button" onClick={() => passwordForm.reset({ currentPassword: '', newPassword: '', confirmPassword: '' })}>Reset</Button>
                  <Button type="submit" loading={changingPassword}>Change password</Button>
                </div>
              </form>
            </div>
          </Card>
        </section>

        <section className="space-y-6">
          <Card>
            <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-slate-900 dark:text-slate-100">Appearance</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Toggle between light and dark mode for your workspace.</p>
              </div>
              <Button variant="secondary" onClick={handleThemeToggle}>Switch to {theme === 'dark' ? 'light' : 'dark'} mode</Button>
            </div>
          </Card>

          <Card>
            <div className="space-y-4 p-6 rounded-3xl border border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/20 dark:text-rose-200">
              <p className="text-sm uppercase tracking-[0.25em]">Danger zone</p>
              <h3 className="text-xl font-semibold">Account information</h3>
              <p className="text-sm text-rose-700 dark:text-rose-200">You can update profile details or reset your password here. For security reasons, account deletion is disabled for now.</p>
            </div>
          </Card>
        </section>
      </div>

      <ToastContainer toasts={toasts} onDismiss={remove} />
    </DashboardLayout>
  );
}
