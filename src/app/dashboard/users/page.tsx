// app/admin/users/page.tsx (Nouvelle page pour la gestion des utilisateurs)
'use client';

import { useState, useEffect, useCallback } from 'react';
import { User } from '../types/user'; // Assurez-vous d'importer depuis le bon chemin
import UserTable from './components/UserTable';
import UserFilter from './components/UserFilter';
import UserForm from './components/UserForm';
import DeleteUserModal from './components/DeleteUserModal';
import UserDetailsModal from './components/UserDetailsModal';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [showDetailsModal, setShowDetailsModal] = useState<User | null>(null);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [filterParams, setFilterParams] = useState<{
    role: string | null;
    search: string;
  }>({ role: null, search: '' });

  const userId = typeof window !== 'undefined' ? localStorage.getItem('managerId') : null;

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (userId) {
          headers['x-user-id'] = userId;
        }
        const res = await fetch('/api/admin/users', { headers });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || 'Erreur lors de la récupération des utilisateurs.');
        }
        const data = await res.json();
        setUsers(data);
        setFilteredUsers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  const handleFilterChange = useCallback(
    (role: string | null, search: string) => {
      setFilterParams({ role, search });
      let filtered = users;
      if (role) {
        filtered = filtered.filter((user) => user.role === role);
      }
      if (search) {
        const lowerSearch = search.toLowerCase();
        filtered = filtered.filter(
          (user) =>
            (user.firstName && user.firstName.toLowerCase().includes(lowerSearch)) ||
            (user.lastName && user.lastName.toLowerCase().includes(lowerSearch)) ||
            user.email.toLowerCase().includes(lowerSearch)
        );
      }
      setFilteredUsers(filtered);
    },
    [users]
  );

  const handleCreate = async (data: {
    role: 'organizer' | 'admin';
    email: string;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
    password?: string;
  }) => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (userId) {
        headers['x-user-id'] = userId;
      }
      const res = await fetch('/api/admin/users/create', {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Erreur lors de la création de l'utilisateur.");
      }
      const response = await res.json();
      window.location.reload();
      setUsers([...users, response]);
      handleFilterChange(filterParams.role, filterParams.search);
      setSuccess('Utilisateur créé avec succès');
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  const handleUpdate = async (data: {
    role: 'organizer' | 'admin';
    email: string;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
    password?: string; // Optionnel pour la mise à jour
  }) => {
    if (!editingUser) return;
    try {
      const updatedData = { ...data, id: editingUser.id };
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (userId) {
        headers['x-user-id'] = userId;
      }
      const res = await fetch('/api/admin/users/update', {
        method: 'PUT',
        headers,
        body: JSON.stringify(updatedData),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Erreur lors de la mise à jour de l'utilisateur.");
      }
      const response = await res.json();
      const updatedUsers = users.map((u) => (u.id === editingUser.id ? response : u));
      window.location.reload();
      setUsers(updatedUsers);
      handleFilterChange(filterParams.role, filterParams.search);
      setSuccess('Utilisateur mis à jour avec succès');
      setEditingUser(null);
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedUserIds.length === 0) return;
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (userId) {
        headers['x-user-id'] = userId;
      }
      const res = await fetch('/api/admin/users/delete', {
        method: 'DELETE',
        headers,
        body: JSON.stringify({ ids: selectedUserIds }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Erreur lors de la suppression des utilisateurs.');
      }
      const updatedUsers = users.filter((u) => !selectedUserIds.includes(u.id));
      setUsers(updatedUsers);
      handleFilterChange(filterParams.role, filterParams.search);
      setSuccess('Utilisateur(s) supprimé(s) avec succès');
      setShowDeleteModal(false);
      setSelectedUserIds([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  const handleViewDetails = (user: User) => {
    setShowDetailsModal(user);
  };

  const handleSelectUsers = (ids: string[]) => {
    setSelectedUserIds(ids);
  };

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <span className="inline-block bg-blue-100 text-red-600 rounded-full p-2">
              <svg width="24" height="24" fill="none">
                <path
                  d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16z"
                  fill="currentColor"
                />
              </svg>
            </span>
            Gestion des utilisateurs
          </h1>
          <p className="text-gray-500 mt-1">Ajoutez, modifiez ou supprimez les utilisateurs de la plateforme.</p>
        </div>
        <button
          onClick={() => {
            setEditingUser(null);
            setShowForm(true);
          }
          }
          className="flex items-center gap-2 px-5 py-2 bg-red-600 text-white rounded-full shadow hover:bg-red-700 transition"
          aria-label="Ajouter un utilisateur"
        >
          <svg width="20" height="20" fill="none">
            <path d="M10 5v10M5 10h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Ajouter un utilisateur
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-100 text-red-700 p-4 rounded mb-4 animate-fade-in">
          <svg width="20" height="20" fill="none">
            <path
              d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V7h2v2z"
              fill="currentColor"
            />
          </svg>
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 bg-green-100 text-green-700 p-4 rounded mb-4 animate-fade-in">
          <svg width="20" height="20" fill="none">
            <path
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-4l-3-3 1.41-1.41L9 11.17l4.59-4.59L15 8l-6 6z"
              fill="currentColor"
            />
          </svg>
          {success}
        </div>
      )}

      {selectedUserIds.length > 0 && (
        <div className="sticky top-0 z-10 flex justify-end mb-4">
          <button
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-full shadow hover:bg-red-600 transition"
            aria-label={`Supprimer ${selectedUserIds.length} utilisateur(s)`}
          >
            <svg width="18" height="18" fill="none">
              <path
                d="M6 6v6m6-6v6M4 4h10v10H4V4z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            Supprimer la sélection ({selectedUserIds.length})
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg p-6">
        <UserFilter onFilterChange={handleFilterChange} />
        <UserTable
          users={filteredUsers}
          onEdit={(user) => {
            setEditingUser(user);
            setShowForm(true);
          }}
          onDelete={(user) => {
            setSelectedUserIds([user.id]);
            setShowDeleteModal(true);
          }}
          onViewDetails={handleViewDetails}
          onSelectUsers={handleSelectUsers}
          isLoading={loading}
        />
      </div>

      {showForm && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
          aria-modal="true"
          role="dialog"
        >
          <div className="bg-white rounded-xl shadow-xl p-8 w-full max-w-lg">
            <UserForm
              user={editingUser ?? undefined}
              onSubmit={editingUser ? handleUpdate : handleCreate}
              onCancel={() => setShowForm(false)}
            />
          </div>
        </div>
      )}

      {showDeleteModal && (
        <DeleteUserModal
          user={null}
          selectedUserCount={selectedUserIds.length}
          onConfirm={handleDeleteSelected}
          onCancel={() => {
            setShowDeleteModal(false);
            setSelectedUserIds([]);
          }}
        />
      )}

      {showDetailsModal && (
        <UserDetailsModal
          user={showDetailsModal}
          onClose={() => setShowDetailsModal(null)}
        />
      )}

      <style jsx global>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.4s;
        }
      `}</style>
    </div>
  );
}