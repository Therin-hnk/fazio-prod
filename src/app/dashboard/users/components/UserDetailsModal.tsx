// app/admin/users/components/UserDetailsModal.tsx
'use client';

import { memo } from 'react';
import { User } from '../../types/user';
import { X, Info, Calendar, Mail, User as UserIcon, Shield } from 'lucide-react';

interface UserDetailsModalProps {
  user: User;
  onClose: () => void;
}

function UserDetailsModal({ user, onClose }: UserDetailsModalProps) {
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 transition-opacity duration-300"
      onClick={handleBackdropClick}
      aria-modal="true"
      role="dialog"
      aria-labelledby="details-modal-title"
    >
      <div className="bg-white rounded-lg shadow-2xl mx-auto p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4 border-b pb-4">
          <h2 id="details-modal-title" className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Info className="h-6 w-6 text-red-600" aria-hidden="true" />
            Détails de l'utilisateur : {user.firstName} {user.lastName}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
            aria-label="Fermer"
          >
            <X className="h-6 w-6 text-gray-600" aria-hidden="true" />
          </button>
        </div>

        {/* Informations générales */}
        <div className="mb-6 bg-gray-50 p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Info className="h-5 w-5 text-red-600" aria-hidden="true" />
            Informations générales
          </h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <dt className="text-sm font-medium text-gray-500">Prénom</dt>
              <dd className="mt-1 text-sm text-gray-900">{user.firstName || 'N/A'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Nom</dt>
              <dd className="mt-1 text-sm text-gray-900">{user.lastName || 'N/A'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Email</dt>
              <dd className="mt-1 text-sm text-gray-900">{user.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Rôle</dt>
              <dd className="mt-1 text-sm text-gray-900">{user.role}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Date de création</dt>
              <dd className="mt-1 text-sm text-gray-900">{new Date(user.createdAt || "").toLocaleDateString('fr-FR')}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Avatar</dt>
              <dd className="mt-1 text-sm text-gray-900">{user.avatarUrl || 'N/A'}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

export default memo(UserDetailsModal);