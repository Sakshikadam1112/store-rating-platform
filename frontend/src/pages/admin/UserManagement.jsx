import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { getUsers, createUser, updateUserRole, deleteUser } from '../../api/endpoints';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import FilterBar from '../../components/ui/FilterBar';
import SearchBar from '../../components/ui/SearchBar';
import Table from '../../components/ui/Table';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import ToastContainer from '../../components/ui/ToastContainer';
import useToast from '../../hooks/useToast';
import usePagination from '../../hooks/usePagination';

export default function UserManagement() {
  const navigate = useNavigate();
  const { toasts, add, remove } = useToast();
  const { page, limit, total, setFromServer, setPage } = usePagination({ page: 1, limit: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortKey, setSortKey] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [updatingRole, setUpdatingRole] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const createForm = useForm({ defaultValues: { name: '', email: '', password: '', address: '', role: 'user' } });

  const columns = useMemo(() => [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role' },
    { key: 'address', label: 'Address' },
    { key: 'created_at', label: 'Created At', sortable: true },
    { key: 'actions', label: 'Actions' },
  ], []);

  useEffect(() => {
    async function loadUsers() {
      setLoading(true);
      setError('');
      try {
        const response = await getUsers({
          search: search || undefined,
          role: roleFilter !== 'all' ? roleFilter : undefined,
          sortBy: sortKey,
          sortOrder,
          page,
          limit,
        });
        const payload = response.data || response;
        const records = payload.data || payload.users || payload;
        setUsers(records || []);
        const meta = payload.meta || { page, limit, total: payload.total ?? records?.length ?? 0 };
        setFromServer({ ...meta, page: meta.page || page, limit: meta.limit || limit, total: meta.total ?? (records?.length || 0) });
      } catch (err) {
        const message = err?.response?.data?.message || err.message || 'Unable to load users.';
        setError(message);
        add(message, 'error');
      } finally {
        setLoading(false);
      }
    }
    loadUsers();
  }, [search, roleFilter, sortKey, sortOrder, page, limit]);

  const handleSort = (key) => {
    if (key === sortKey) setSortOrder((current) => (current === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    setUpdatingRole(userId);
    try {
      await updateUserRole(userId, nextRole);
      setUsers((current) => current.map((user) => (user.id === userId ? { ...user, role: nextRole } : user)));
      add('Role updated successfully.', 'success');
    } catch (err) {
      add(err?.response?.data?.message || err.message || 'Unable to save role update.', 'error');
    } finally {
      setUpdatingRole(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteUser(confirmDelete.id);
      setUsers((current) => current.filter((user) => user.id !== confirmDelete.id));
      add('User removed successfully.', 'success');
      setConfirmDelete(null);
    } catch (err) {
      add(err?.response?.data?.message || err.message || 'Unable to delete user.', 'error');
    }
  };

  const tableData = useMemo(
    () => users.map((user) => ({
      name: user.name,
      email: user.email,
      role: (
        <select
          value={user.role}
          onChange={(event) => handleRoleChange(user.id, event.target.value)}
          className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          disabled={updatingRole === user.id}
        >
          <option value="user">User</option>
          <option value="owner">Owner</option>
          <option value="admin">Admin</option>
        </select>
      ),
      address: user.address || '-',
      created_at: new Date(user.created_at || user.createdAt || user.createdAt || '').toLocaleDateString() || '-',
      actions: (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => navigate(`/profile?user=${user.id}`)}>View profile</Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmDelete(user)}>Delete</Button>
        </div>
      ),
    })),
    [users, navigate, updatingRole]
  );

  return (
    <DashboardLayout title="User management">
      <div className="space-y-6">
        <div className="grid gap-4 lg:grid-cols-[1.4fr_auto]">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <SearchBar value={search} onChange={setSearch} placeholder="Search users by name, email or address" onClear={() => setSearch('')} />
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Role filter</label>
              <select
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                value={roleFilter}
                onChange={(event) => { setRoleFilter(event.target.value); setPage(1); }}
              >
                <option value="all">All roles</option>
                <option value="admin">Admin</option>
                <option value="owner">Owner</option>
                <option value="user">User</option>
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end">
            <Button onClick={() => setIsCreateModalOpen(true)}>Add user</Button>
          </div>

          <FilterBar sortBy={sortKey} sortOrder={sortOrder} onChange={({ sortBy, sortOrder }) => { if (sortBy) setSortKey(sortBy); if (sortOrder) setSortOrder(sortOrder); }} onApply={() => setPage(1)} />
        </div>

        <Table columns={columns} data={tableData} sortKey={sortKey} sortOrder={sortOrder} onSort={handleSort} loading={loading}>
          {error ? <div className="text-slate-500 dark:text-slate-400">{error}</div> : 'No users matched your search.'}
        </Table>

        <Pagination page={page} total={total} limit={limit} onPageChange={setPage} />
      </div>

      <Modal title="Delete user" isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
        <p className="text-sm text-slate-600 dark:text-slate-300">This action will permanently remove the selected user. Are you sure you want to continue?</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirmDelete(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </div>
      </Modal>

      <ToastContainer toasts={toasts} onDismiss={remove} />
    </DashboardLayout>
  );
}
