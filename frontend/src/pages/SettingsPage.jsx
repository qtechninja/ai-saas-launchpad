import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Trash2, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import { PlanBadge } from '../components/ui/Badge';

function ProfileSection() {
  const { user, updateUser } = useAuth();
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name?.trim()) e.name = 'Name is required';
    if (!form.email || !form.email.includes('@')) e.email = 'Valid email required';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      const res = await api.put('/auth/profile', { name: form.name, email: form.email });
      updateUser(res.data);
      addToast('Profile updated', 'success');
    } catch (err) {
      addToast(err.message || 'Update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Profile" subtitle="Update your name and email address" />
      <CardBody>
        <form onSubmit={handleSubmit} className="space-y-4 max-w-sm">
          <Input
            label="Full name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={errors.name}
            autoComplete="name"
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            error={errors.email}
            autoComplete="email"
          />
          <Button type="submit" loading={loading}>Save changes</Button>
        </form>
      </CardBody>
    </Card>
  );
}

function PasswordSection() {
  const { addToast } = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.currentPassword) e.currentPassword = 'Current password required';
    if (!form.newPassword || form.newPassword.length < 6) e.newPassword = 'At least 6 characters';
    if (form.newPassword !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await api.put('/auth/password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      addToast('Password updated', 'success');
    } catch (err) {
      addToast(err.message || 'Password update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Password" subtitle="Change your account password" />
      <CardBody>
        <form onSubmit={handleSubmit} className="space-y-4 max-w-sm">
          <Input
            label="Current password"
            type="password"
            value={form.currentPassword}
            onChange={(e) => setForm((f) => ({ ...f, currentPassword: e.target.value }))}
            error={errors.currentPassword}
            autoComplete="current-password"
          />
          <Input
            label="New password"
            type="password"
            value={form.newPassword}
            onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))}
            error={errors.newPassword}
            hint="Minimum 6 characters"
            autoComplete="new-password"
          />
          <Input
            label="Confirm new password"
            type="password"
            value={form.confirmPassword}
            onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
          <Button type="submit" loading={loading}>Update password</Button>
        </form>
      </CardBody>
    </Card>
  );
}

function AccountSection() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!password) { setPasswordError('Password required'); return; }
    setPasswordError('');
    setDeleting(true);
    try {
      await api.delete('/auth/account', { password });
      logout();
      navigate('/');
      addToast('Account deleted', 'info');
    } catch (err) {
      setPasswordError(err.message || 'Incorrect password');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader title="Account Information" />
        <CardBody>
          <dl className="space-y-4 mb-6">
            <div>
              <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Email</dt>
              <dd className="mt-1 text-sm text-gray-900">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Plan</dt>
              <dd className="mt-1"><PlanBadge plan={user?.plan} /></dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Member since</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                  : '—'}
              </dd>
            </div>
          </dl>
        </CardBody>
      </Card>

      <Card className="border-red-200">
        <CardHeader title="Danger Zone" subtitle="Irreversible account actions" />
        <CardBody>
          <p className="text-sm text-gray-600 mb-4">
            Deleting your account permanently removes all your analyses and data. This action cannot be undone.
          </p>
          <Button variant="danger" onClick={() => setDeleteModalOpen(true)} size="sm">
            <Trash2 className="w-4 h-4 mr-2" />
            Delete account
          </Button>
        </CardBody>
      </Card>

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setPassword(''); setPasswordError(''); }}
        title="Delete Account"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">
              This will permanently delete your account and all analyses. This cannot be undone.
            </p>
          </div>
          <Input
            label="Confirm with your password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }}
            error={passwordError}
            autoComplete="current-password"
          />
          <div className="flex gap-3">
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={deleting}
              className="flex-1"
            >
              Delete my account
            </Button>
            <Button
              variant="secondary"
              onClick={() => { setDeleteModalOpen(false); setPassword(''); setPasswordError(''); }}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default function SettingsPage() {
  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your account preferences</p>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wide">
          <User className="w-4 h-4" />
          Profile
        </div>
        <ProfileSection />

        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wide pt-2">
          <Lock className="w-4 h-4" />
          Security
        </div>
        <PasswordSection />

        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wide pt-2">
          <AlertTriangle className="w-4 h-4" />
          Account
        </div>
        <AccountSection />
      </div>
    </div>
  );
}
