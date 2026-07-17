// types/user.ts (Ajouter ce fichier ou étendre event.ts avec ces interfaces)
export interface User {
  id: string;
  role: 'organizer' | 'admin';
  email: string;
  firstName: string | null | undefined;
  lastName: string | null | undefined;
  avatarUrl: string | null | undefined;
  createdAt: string | null;
  // Note: Le mot de passe n'est pas inclus pour des raisons de sécurité (non renvoyé par l'API)
  events?: Event[]; // Optionnel, si on veut afficher les événements associés
}