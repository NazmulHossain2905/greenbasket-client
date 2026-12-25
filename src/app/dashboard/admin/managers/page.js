'use client';

// Manage Store Managers: list + activate / deactivate accounts.

import { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { userAPI } from '@/services/api';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { LoadingScreen, EmptyState } from '@/components/shared/UIComponents';
import { UserCog, ShieldCheck, ShieldX, Store } from 'lucide-react';

export default function ManageManagersPage() {
  const [managers, setManagers] = useState(null);
  const [updating, setUpdating] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await userAPI.adminManagers();
      setManagers(res.data);
    } catch (err) {
      toast.error(err.message || 'Could not load store managers');
      setManagers([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (id, status, name) => {
    const verb = status === 'active' ? 'Activate' : 'Deactivate';
    if (!confirm(`${verb} the account of "${name}"?`)) return;
    setUpdating(id + status);
    try {
      await userAPI.toggleManager(id, status);
      toast.success(`Manager account ${status === 'active' ? 'activated' : 'deactivated'} successfully`);
      load(); // refresh list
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
            <table className="w-full min-w-[48rem] text-sm">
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
                {managers.map((m) => (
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
                      <span className={`badge ${m.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {m.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        {m.status === 'active' ? (
                          <button
                            onClick={() => toggle(m._id, 'inactive', m.name)}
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
                        ) : (
                          <button
                            onClick={() => toggle(m._id, 'active', m.name)}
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
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
