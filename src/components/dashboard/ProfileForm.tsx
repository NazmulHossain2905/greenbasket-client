'use client';

// Profile Management page (shared shape for all roles, passed via props).
// Photo upload: user picks a real file from their PC -> POST /api/upload
// (ImgBB-backed) -> hosted URL is saved with the profile.

import { useEffect, useRef, useState } from 'react';
import { userAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { UserRound, Save, ImagePlus, Loader2 } from 'lucide-react';

function isFetchError(err: unknown): err is TypeError {
  return err instanceof TypeError && err.message?.includes('fetch');
}

const errMessage = (err: unknown, fallback: string) =>
  isFetchError(err)
    ? 'Unable to reach the GreenBasket API server. Make sure the backend server is running (port 5000).'
    : (err as Error)?.message || fallback;

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB, matches the backend limit

export function ProfileForm() {
  const { refreshUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', photo: '', phone: '', address: '' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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
      })
      .catch((err) => toast.error(errMessage(err, 'Could not load profile')));
  }, []);

  const setField = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  // Real file selection from the user's PC, with local validation + preview.
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error('Only JPG, PNG, WEBP or GIF images are allowed');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error('Image must be smaller than 5MB');
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file)); // instant local preview
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Name is required');
      return;
    }
    setSaving(true);
    try {
      let photoUrl = form.photo;

      // 1) Upload the picked image file first (multipart -> ImgBB).
      if (selectedFile) {
        const up = await userAPI.uploadImage(selectedFile);
        photoUrl = up.data.url;
      }

      // 2) Save the profile with the hosted image URL.
      await userAPI.updateProfile({ ...form, photo: photoUrl });
      await refreshUser();

      // Reflect the new photo immediately, then clean up the picker.
      setProfile((p) => ({ ...p, photo: photoUrl }));
      setForm((f) => ({ ...f, photo: photoUrl }));
      clearSelectedFile();
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(errMessage(err, 'Could not update profile'));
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

  const shownPhoto = preview || profile.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=16a34a&color=fff&size=128`;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Summary card */}
      <div className="card h-fit p-6 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shownPhoto} alt={profile.name} className="mx-auto h-28 w-28 rounded-2xl object-cover" />
        <h3 className="mt-4 font-bold text-gray-900">{profile.name}</h3>
        <p className="text-sm text-gray-500">{profile.email}</p>
        <span className="badge mt-3 bg-brand-light text-brand capitalize">
          {profile.role === 'storeManager' ? 'Store Manager' : profile.role}
        </span>
        <p className="mt-4 text-xs text-gray-400">
          Member since{' '}
          {new Date(profile.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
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
            <input id="pname" value={form.name} onChange={setField('name')} className="input-field" />
          </div>
          <div>
            <label className="label-text" htmlFor="pphone">Phone Number</label>
            <input id="pphone" value={form.phone} onChange={setField('phone')} className="input-field" placeholder="01XXXXXXXXX" />
          </div>
        </div>

        {/* Real image upload from the user's PC */}
        <div>
          <label className="label-text" htmlFor="pphoto">Profile Photo</label>
          <input
            id="pphoto"
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={onFileChange}
            className="input-field cursor-pointer file:mr-3 file:rounded-lg file:border-0 file:bg-brand-light file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand"
          />
          <p className="mt-1 text-xs text-gray-400">Pick a JPG, PNG, WEBP or GIF from your computer (max 5MB). It is uploaded and hosted automatically.</p>
          {selectedFile && (
            <div className="mt-2 flex items-center justify-between rounded-xl bg-brand-light px-3 py-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-brand">
                <ImagePlus className="h-4 w-4" /> {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
              </span>
              <button type="button" onClick={clearSelectedFile} className="text-xs font-bold text-red-500 hover:underline">
                Remove
              </button>
            </div>
          )}
        </div>

        <div>
          <label className="label-text" htmlFor="paddress">Address</label>
          <textarea id="paddress" value={form.address} onChange={setField('address')} className="input-field min-h-20 resize-y" placeholder="Your address" />
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
