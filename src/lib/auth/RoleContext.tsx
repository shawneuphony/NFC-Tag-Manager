// src/lib/auth/RoleContext.tsx
//
// Lightweight role context. In production replace setRole() with your real
// auth system (JWT claims, Supabase user metadata, etc.).
// Roles:
//   'member' — end user, sees only decoded record content
//   'staff'  — club employee, sees decoded records + technical tag metadata

import React, { createContext, useContext, useState } from 'react';

export type UserRole = 'member' | 'staff';

interface RoleContextType {
  role: UserRole;
  isStaff: boolean;
  setRole: (role: UserRole) => void;
}

const RoleContext = createContext<RoleContextType>({
  role: 'member',
  isStaff: false,
  setRole: () => {},
});

export const useRole = () => useContext(RoleContext);

export const RoleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('member');

  return (
    <RoleContext.Provider value={{ role, isStaff: role === 'staff', setRole }}>
      {children}
    </RoleContext.Provider>
  );
};