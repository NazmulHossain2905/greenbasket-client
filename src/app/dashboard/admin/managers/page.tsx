'use client';

// Manage Store Managers: list + approval with store assignment +
// activate / deactivate accounts + rejection of pending applications.

import { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { userAPI, catalogAPI } from '@/services/api';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { LoadingScreen, EmptyState } from '@/components/shared/UIComponents';
import { UserCog, ShieldCheck, ShieldX, Store, CheckCircle2, XCircle, Plus } from 'lucide-react';

const managerState = (m) => {
  if (m.managerStatus === 'pending') return 'pending';
  if (m.managerStatus === 'rejected') return 'rejected';
  return m.status === 'active' ? 'active' : 'inactive';
};

const STATE_BADGE = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  active: 'bg-green-100 text-green-700',
  rejected: 'bg-gray-200 text-gray-500',
  inactive: 'bg-red-100 text-red-600',
};

const STATE_LABEL = {
  pending: 'Pending Approval',
  active: 'Active',
  rejected: 'Rejected',
  inactive: 'Inactive',
};

export default function ManageManagersPage() {
  const [managers, setManagers] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [approveFor, setApproveFor] = useState(null); // manager pending approval
  const [stores, setStores] = useState([]);
  const [form, setForm] = useState<{ mode: 'existing' | 'new'; storeId: string; storeName: string; storeAddress: string; storePhone: string }>({
    mode: 'new',
    storeId: '',
    storeName: '',
    storeAddress: '',
    storePhone: '',
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    userAPI
      .adminManagers()
      .then((res) => setManagers(res.data))
      .catch((err) => {
        toast.error(err.message || 'Could not load store managers');
        setManagers([]);
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Stores without a manager, offered for assignment in the approve dialog
  const loadStores = useCallback(() => {
    catalogAPI
      .stores()
      .then((res) => setStores((res.data || []).filter((s) => !s.manager)))
      .catch(() => setStores([]));
  }, []);

  const openApprove = (m) => {
    setApproveFor(m);
    setForm({ mode: 'new', storeId: '', storeName: `${m.name.split(' ')[0]}'s Store`, storeAddress: '', storePhone: '' });
    loadStores();
  };

  const submitApproval = async () => {
    if (!approveFor) return;
    if (form.mode === 'existing' && !form.storeId) {
      toast.error('Select an existing store first');
      return;
    }
    if (form.mode === 'new' && form.storeName.trim().length < 2) {
      toast.error('Enter a store name (at least 2 characters)');
      return;
    }
    setSaving(true);
    try {
      const body =
        form.mode === 'existing'
          ? { storeId: form.storeId }
          : { newStoreName: form.storeName.trim(), storeAddress: form.storeAddress.trim(), storePhone: form.storePhone.trim() };
      const res = await userAPI.approveManager(approveFor._id, body);
      toast.success(`Manager approved — assigned to "${res.data.store.name}"`);
      setApproveFor(null);
      load();
    } catch (err) {
      toast.error(err.message || 'Could not approve the manager');
    } finally {
      setSaving(false);
    }
  };

  const reject = async (m) => {
    if (!window.confirm(`Reject the store manager application of "${m.name}"?`)) return;
    setUpdating(m._id + 'reject');
    try {
      await userAPI.rejectManager(m._id);
      toast.success('Manager application rejected');
      load();
    } catch (err) {
      toast.error(err.message || 'Could not reject the application');
    } finally {
      setUpdating(null);
    }
  };

  const toggle = async (m, status) => {
    const verb = status === 'active' ? 'Activate' : 'Deactivate';
    if (!window.confirm(`${verb} the account of "${m.name}"?`)) return;
    setUpdating(m._id + status);
    try {
      await userAPI.toggleManager(m._id, status);
      toast.success(`Manager account ${status === 'active' ? 'activated' : 'deactivated'} successfully`);
      load();
    } catch (err) {
      toast.error(err.message || `Could not ${verb.toLowerCase()} the manager`);
    } finally {
      setUpdating(null);
    }
  };

  return (
    <DashboardLayout role="admin" title="Manage Store Managers">
      {managers === null ? (
        <LoadingScreen label="Loading store managers..." />
      ) : managers.length === 0 ? (
        <EmptyState icon={UserCog} title="No store managers" message="No users have registered as Store Managers yet." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase text-gray-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Manager</th>
                  <th className="px-5 py-3 font-semibold">Assigned Store</th>
                  <th className="px-5 py-3 font-semibold">Registered</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {managers.map((m) => {
                  const state = managerState(m);
                  return (
                    <tr key={m._id} className="hover:bg-brand-light/40">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={m.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=0d9488&color=fff`}
                            alt={m.name}
                            className="h-11 w-11 rounded-xl object-cover"
                          />
                          <div>
                            <p className="font-bold text-gray-900">{m.name}</p>
                            <p className="text-xs text-gray-400">{m.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {m.store ? (
                          <span className="badge items-center gap-1.5 bg-brand-light px-3 py-1.5 text-brand">
                            <Store className="h-3.5 w-3.5" /> {m.store.name}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">No store assigned</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-gray-600">{formatDate(m.createdAt)}</td>
                      <td className="px-5 py-4">
                        <span className={`badge ${STATE_BADGE[state]}`}>{STATE_LABEL[state]}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap justify-end gap-2">
                          {state === 'pending' && (
                            <>
                              <button
                                onClick={() => openApprove(m)}
                                className="btn-primary !px-4 !py-2 !text-xs"
                              >
                                <CheckCircle2 className="h-4 w-4" /> Approve &amp; Assign Store
                              </button>
                              <button
                                onClick={() => reject(m)}
                                disabled={updating === m._id + 'reject'}
                                className="btn-danger !px-4 !py-2 !text-xs"
                              >
                                <XCircle className="h-4 w-4" /> Reject
                              </button>
                            </>
                          )}
                          {state === 'active' && (
                            <button
                              onClick={() => toggle(m, 'inactive')}
                              disabled={updating === m._id + 'inactive'}
                              className="btn-danger !px-4 !py-2 !text-xs"
                            >
                              {updating === m._id + 'inactive' ? (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                              ) : (
                                <ShieldX className="h-4 w-4" />
                              )}
                              Deactivate
                            </button>
                          )}
                          {state === 'inactive' && (
                            <button
                              onClick={() => toggle(m, 'active')}
                              disabled={updating === m._id + 'active'}
                              className="btn-primary !px-4 !py-2 !text-xs"
                            >
                              {updating === m._id + 'active' ? (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                              ) : (
                                <ShieldCheck className="h-4 w-4" />
                              )}
                              Activate
                            </button>
                          )}
                          {state === 'rejected' && <span className="text-xs text-gray-400">No actions</span>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Approve & assign store dialog */}
      {approveFor && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-gray-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-1 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">Approve Store Manager</h3>
              <button type="button" onClick={() => setApproveFor(null)} className="text-gray-400 hover:text-gray-600" aria-label="Close">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-4 text-sm text-gray-500">
              Approve <span className="font-semibold text-gray-800">{approveFor.name}</span> and assign the store they will manage.
            </p>

            <div className="space-y-4">
              {/* Option A: create a new store */}
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors ${form.mode === 'new' ? 'border-brand bg-brand-light/60' : 'border-gray-200'}`}>
                <input
                  type="radio"
                  name="store-mode"
                  className="mt-1 accent-green-600"
                  checked={form.mode === 'new'}
                  onChange={() => setForm((f) => ({ ...f, mode: 'new' }))}
                />
                <div className="w-full">
                  <span className="flex items-center gap-2 text-sm font-bold text-gray-900">
                    <Plus className="h-4 w-4 text-brand" /> Create a new store for this manager
                  </span>
                  {form.mode === 'new' && (
                    <div className="mt-3 space-y-3">
                      <input
                        className="input-field"
                        placeholder="Store name (e.g. GreenBasket Dhanmondi)"
                        value={form.storeName}
                        onChange={(e) => setForm((f) => ({ ...f, storeName: e.target.value }))}
                      />
                      <input
                        className="input-field"
                        placeholder="Store address (optional)"
                        value={form.storeAddress}
                        onChange={(e) => setForm((f) => ({ ...f, storeAddress: e.target.value }))}
                      />
                      <input
                        className="input-field"
                        placeholder="Store phone (optional)"
                        value={form.storePhone}
                        onChange={(e) => setForm((f) => ({ ...f, storePhone: e.target.value }))}
                      />
                    </div>
                  )}
                </div>
              </label>

              {/* Option B: assign an existing unclaimed store */}
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors ${form.mode === 'existing' ? 'border-brand bg-brand-light/60' : 'border-gray-200'} ${stores.length === 0 ? 'opacity-50' : ''}`}>
                <input
                  type="radio"
                  name="store-mode"
                  className="mt-1 accent-green-600"
                  checked={form.mode === 'existing'}
                  disabled={stores.length === 0}
                  onChange={() => setForm((f) => ({ ...f, mode: 'existing' }))}
                />
                <div className="w-full">
                  <span className="flex items-center gap-2 text-sm font-bold text-gray-900">
                    <Store className="h-4 w-4 text-brand" /> Assign an existing store without a manager
                  </span>
                  {form.mode === 'existing' && (
                    <select
                      className="input-field mt-3"
                      value={form.storeId}
                      onChange={(e) => setForm((f) => ({ ...f, storeId: e.target.value }))}
                    >
                      <option value="">Select a store…</option>
                      {stores.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  )}
                  {stores.length === 0 && (
                    <p className="mt-1 text-xs text-gray-400">No unassigned stores exist — create a new store instead.</p>
                  )}
                </div>
              </label>
            </div>

            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setApproveFor(null)} className="btn-outline flex-1" disabled={saving}>
                Cancel
              </button>
              <button type="button" onClick={submitApproval} className="btn-primary flex-1" disabled={saving}>
                {saving ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <CheckCircle2 className="h-5 w-5" />}
                {saving ? 'Approving...' : 'Approve Manager'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
