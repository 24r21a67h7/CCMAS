import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "officer" | "hq";

export interface AuthorizedUser {
  id: string;
  username: string;
  position: string;
  station: string;
  badgeNumber: string;
  role: UserRole;
}

export interface RegisterPayload {
  username: string;
  password: string;
  position: string;
  station: string;
  badgeNumber: string;
}

export interface PendingRegistration {
  username: string;
  password: string;
  position: string;
  station: string;
  badgeNumber: string;
  submittedAt: string;
}

interface AuthorizedAuthStore {
  user: AuthorizedUser | null;
  customAccounts: Record<string, { password: string; user: Omit<AuthorizedUser, "id"> }>;
  pendingRegistrations: Record<string, PendingRegistration>;
  login: (username: string, password: string) => boolean;
  register: (payload: RegisterPayload) => { ok: boolean; error?: string; pending?: boolean };
  approveRegistration: (username: string) => void;
  rejectRegistration: (username: string) => void;
  logout: () => void;
}

const DEFAULT_PERSONNEL: Record<string, { password: string; user: Omit<AuthorizedUser, "id"> }> = {
  hq_admin: {
    password: "hq@2024",
    user: {
      username: "hq_admin",
      position: "Headquarters Administrator",
      station: "National Headquarters",
      badgeNumber: "HQ-001",
      role: "hq",
    },
  },
  hq_reviewer: {
    password: "review@2024",
    user: {
      username: "hq_reviewer",
      position: "HQ Review Officer",
      station: "National Headquarters",
      badgeNumber: "HQ-014",
      role: "hq",
    },
  },
  cwc_admin: {
    password: "cwc@2024",
    user: {
      username: "cwc_admin",
      position: "Child Welfare Commissioner",
      station: "Child Welfare Center",
      badgeNumber: "CWC-1098",
      role: "officer",
    },
  },
  officer_sharma: {
    password: "sharma@123",
    user: {
      username: "officer_sharma",
      position: "Senior Police Officer",
      station: "Delhi North District",
      badgeNumber: "DLH-156",
      role: "officer",
    },
  },
  officer_desai: {
    password: "desai@456",
    user: {
      username: "officer_desai",
      position: "Police Officer",
      station: "Mumbai South District",
      badgeNumber: "MUM-287",
      role: "officer",
    },
  },
  officer_singh: {
    password: "singh@789",
    user: {
      username: "officer_singh",
      position: "Inspector",
      station: "Delhi South District",
      badgeNumber: "DLH-445",
      role: "officer",
    },
  },
};

export const useAuthorizedAuth = create<AuthorizedAuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      customAccounts: {},
      pendingRegistrations: {},

      login: (username: string, password: string) => {
        const uname = username.trim().toLowerCase();
        // Block login if still pending approval
        if (get().pendingRegistrations[uname]) {
          return false;
        }
        const personnel = get().customAccounts[uname] || DEFAULT_PERSONNEL[uname];
        if (!personnel || personnel.password !== password) {
          return false;
        }
        set({ user: { id: `user_${uname}`, ...personnel.user } });
        return true;
      },

      register: ({ username, password, position, station, badgeNumber }) => {
        const uname = username.trim().toLowerCase();
        if (!uname || !password || !position || !station || !badgeNumber) {
          return { ok: false, error: "All fields are required" };
        }
        if (uname.length < 3) {
          return { ok: false, error: "Username must be at least 3 characters" };
        }
        if (password.length < 6) {
          return { ok: false, error: "Password must be at least 6 characters" };
        }
        if (DEFAULT_PERSONNEL[uname] || get().customAccounts[uname]) {
          return { ok: false, error: "Username already taken" };
        }
        if (get().pendingRegistrations[uname]) {
          return { ok: false, error: "A registration request with this username is already pending HQ review" };
        }
        set((state) => ({
          pendingRegistrations: {
            ...state.pendingRegistrations,
            [uname]: { username: uname, password, position, station, badgeNumber, submittedAt: new Date().toISOString() },
          },
        }));
        return { ok: true, pending: true };
      },

      approveRegistration: (username: string) => {
        const uname = username.trim().toLowerCase();
        const pending = get().pendingRegistrations[uname];
        if (!pending) return;
        const newAccount = {
          password: pending.password,
          user: {
            username: uname,
            position: pending.position,
            station: pending.station,
            badgeNumber: pending.badgeNumber,
            role: "officer" as UserRole,
          },
        };
        set((state) => {
          const { [uname]: _removed, ...remaining } = state.pendingRegistrations;
          return {
            customAccounts: { ...state.customAccounts, [uname]: newAccount },
            pendingRegistrations: remaining,
          };
        });
      },

      rejectRegistration: (username: string) => {
        const uname = username.trim().toLowerCase();
        set((state) => {
          const { [uname]: _removed, ...remaining } = state.pendingRegistrations;
          return { pendingRegistrations: remaining };
        });
      },

      logout: () => set({ user: null }),
    }),
    {
      name: "authorized-auth-v4",
      partialize: (s) => ({ user: s.user, customAccounts: s.customAccounts, pendingRegistrations: s.pendingRegistrations }),
    }
  )
);
