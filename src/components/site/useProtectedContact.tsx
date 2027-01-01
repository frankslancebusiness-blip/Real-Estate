import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  fetchProtectedContactState,
  logoutCustomerApi,
  recordPropertyLeadApi,
} from "@/lib/api";
import type {
  CustomerAccount,
  LeadEnquiryType,
  PublicBusinessContact,
} from "@/lib/land-portal";

type ContactState = {
  authenticated: boolean;
  customer: CustomerAccount | null;
  contact: PublicBusinessContact | null;
};

const PHONE_GATE_STORAGE_KEY = "aurelle_phone_gate_done";

type ProtectedContactContextValue = ContactState & {
  isLoading: boolean;
  phoneGateChecked: boolean;
  phoneGateUnlocked: boolean;
  completePhoneGate: () => void;
  refreshContact: () => Promise<void>;
  signOutCustomer: () => Promise<void>;
  recordLead: (input: {
    propertyId: string;
    propertySlug: string;
    propertyTitle: string;
    propertyLocation: string;
    propertyPrice: string;
    enquiryType: LeadEnquiryType;
    notes?: string | undefined;
  }) => Promise<{ ok: true; contact: PublicBusinessContact } | { ok: false; error: string }>;
};

const ProtectedContactContext = createContext<ProtectedContactContextValue | null>(null);

async function readSupabaseAccessToken(): Promise<string | undefined> {
  if (typeof window === "undefined") return undefined;
  const hasPublicSupabase =
    Boolean(import.meta.env["VITE_SUPABASE_URL"]) &&
    Boolean(import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]);
  if (!hasPublicSupabase) return undefined;

  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token;
  } catch {
    return undefined;
  }
}

export function ProtectedContactProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ContactState>({
    authenticated: false,
    customer: null,
    contact: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [phoneGateChecked, setPhoneGateChecked] = useState(false);
  const [phoneGateUnlocked, setPhoneGateUnlocked] = useState(false);

  useEffect(() => {
    try {
      setPhoneGateUnlocked(window.sessionStorage.getItem(PHONE_GATE_STORAGE_KEY) === "1");
    } catch {
      setPhoneGateUnlocked(false);
    } finally {
      setPhoneGateChecked(true);
    }
  }, []);

  const completePhoneGate = useCallback(() => {
    try {
      window.sessionStorage.setItem(PHONE_GATE_STORAGE_KEY, "1");
    } catch {
      // SessionStorage may be blocked in strict privacy contexts.
    }
    setPhoneGateUnlocked(true);
  }, []);

  const refreshContact = useCallback(async () => {
    try {
      const accessToken = await readSupabaseAccessToken();
      const next = await fetchProtectedContactState(accessToken);
      setState(next);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshContact();
  }, [refreshContact]);

  const signOutCustomer = useCallback(async () => {
    await logoutCustomerApi();
    const hasPublicSupabase =
      typeof window !== "undefined" &&
      Boolean(import.meta.env["VITE_SUPABASE_URL"]) &&
      Boolean(import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]);
    if (hasPublicSupabase) {
      try {
        const { supabase } = await import("@/integrations/supabase/client");
        await supabase.auth.signOut();
      } catch {
        // Local cookie already cleared.
      }
    }
    try {
      window.sessionStorage.removeItem(PHONE_GATE_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    setPhoneGateUnlocked(false);
    setState({ authenticated: false, customer: null, contact: null });
  }, []);

  const recordLead = useCallback(
    async (input: {
      propertyId: string;
      propertySlug: string;
      propertyTitle: string;
      propertyLocation: string;
      propertyPrice: string;
      enquiryType: LeadEnquiryType;
      notes?: string | undefined;
    }): Promise<{ ok: true; contact: PublicBusinessContact } | { ok: false; error: string }> => {
      const accessToken = await readSupabaseAccessToken();
      const res = await recordPropertyLeadApi({
        ...input,
        ...(accessToken ? { accessToken } : {}),
      });
      if (!res.ok) return res;
      setState((prev) => ({
        ...prev,
        authenticated: true,
        contact: res.contact,
      }));
      return { ok: true, contact: res.contact };
    },
    [],
  );

  return (
    <ProtectedContactContext.Provider
      value={{
        authenticated: Boolean(state.authenticated && state.contact),
        customer: state.customer,
        contact: state.contact,
        isLoading,
        phoneGateChecked,
        phoneGateUnlocked,
        completePhoneGate,
        refreshContact,
        signOutCustomer,
        recordLead,
      }}
    >
      {children}
    </ProtectedContactContext.Provider>
  );
}

export function useProtectedContact(): ProtectedContactContextValue {
  const ctx = useContext(ProtectedContactContext);
  if (!ctx) {
    return {
      authenticated: false,
      customer: null,
      contact: null,
      isLoading: false,
      phoneGateChecked: true,
      phoneGateUnlocked: true,
      completePhoneGate: () => {},
      refreshContact: async () => {},
      signOutCustomer: async () => {},
      recordLead: async () => ({
        ok: false,
        error: "Contact session provider not initialized.",
      }),
    };
  }
  return ctx;
}
