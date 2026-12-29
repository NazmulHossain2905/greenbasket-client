'use client';

// Profile Management page (shared shape for all roles, passed via props).

import { useEffect, useState } from 'react';
import { userAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { UserRound, Save } from 'lucide-react';

function isFetchError(err: unknown): err is TypeError {
  return err instanceof TypeError && err.message?.includes('fetch');
}

export function ProfileForm() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', photo: '', phone: '', address: '' });
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    userAPI
      .profile()
      .then((res) => {
        setProfile(res.data);
        setForm({
          name: res.data.name || '',
          photo: res.data.photo || '',
          phone: res.data.phone || '',
          address: res.data.address || '',
        });
        setProfileError(null);
      })
      .catch((err) => {
        const msg = isFetchError(err)
          ? 'Unable to reach the GreenBasket API server. Make sure the backend server is running (port 5000).'
          : err.message || 'Could not load profile';
        toast.error(msg);
        setProfileError(msg);
      });
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Name is required');
      return;
    }
    setSaving(true);
    try {
      await userAPI.updateProfile(form);
      await refreshUser();
      toast.success('Profile updated successfully');
      setProfileError(null);
    } catch (err) {
      const msg = isFetchError(err)
        ? 'Unable to reach the GreenBasket API server. Make sure the backend server is running (port 5000).'
        : err.message || 'Could not update profile';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (!profile) {
    return (
      <div className="card p-6">
        <div className="skeleton h-16 w-16 !rounded-full" />
        <div className="mt-4 space-y-2">
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-4 w-2/3" />
          <div className="skeleton h-10 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Summary card */}
      <div className="card h-fit p-6 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=16a34a&color=fff&size=128`}
          alt={profile.name}
          className="mx-auto h-28 w-28 rounded-2xl object-cover"
        />
        <h3 className="mt-4 font-bold text-gray-900">{profile.name}</h3>
        <p className="text-sm text-gray-500">{profile.email}</p>
        <span className="badge mt-3 bg-brand-light text-brand capitalize">
          {profile.role === 'storeManager' ? 'Store Manager' : profile.role}
        </span>
        <p className="mt-4 text-xs text-gray-400">
          Member since {new Date(profile.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        </p>
      </div>

      {/* Edit form */}
      <form onSubmit={onSubmit} className="card space-y-4 p-6 lg:col-span-2">
        <h3 className="flex items-center gap-2 text-base font-bold text-gray-900">
          <UserRound className="h-5 w-5 text-brand" /> Update Personal Information
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text" htmlFor="pname">Full Name</label>
            <input id="pname" value={form.name} onChange={set('name')} className="input-field" />
          </div>
          <div>
            <label className="label-text" htmlFor="pphone">Phone Number</label>
            <input id="pphone" value={form.phone} onChange={set('phone')} className="input-field" placeholder="01XXXXXXXXX" />
          </div>
        </div>
        <div>
          <label className="label-text" htmlFor="pphoto">Photo URL</label>
          <input id="pphoto" value={form.photo} onChange={set('photo')} className="input-field" placeholder="https://..." />
        </div>
        <div>
          <label className="label-text" htmlFor="paddress">Address</label>
          <textarea id="paddress" value={form.address} onChange={set('address')} className="input-field min-h-20 resize-y" placeholder="Your address" />
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}