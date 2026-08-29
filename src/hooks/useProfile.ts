import { useEffect, useState } from "react";
import { fetchProfile, type Profile } from "@/services/profiles";
import { isPerfilCompleto } from "@/types/perfil";

export function useProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const reload = async () => {
    if (!userId) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProfile(userId);
      setProfile(data);
    } catch (err) {
      setError(err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, [userId]);

  return {
    profile,
    loading,
    error,
    reload,
    isComplete: profile ? isPerfilCompleto(profile) : false,
    isAdmin: profile?.is_admin === true,
  };
}
