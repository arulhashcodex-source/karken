import { createContext, useContext } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserProfile } from "@/serviceApi/RegisterApi";

const ProfileContext = createContext(null);

export const ProfileProvider = ({ children }) => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["user-profile"],
    queryFn: getUserProfile,
    staleTime: Infinity,              
    cacheTime: 30 * 60 * 1000,      //    // keep cache 30 min
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    enabled: !!localStorage.getItem("token"), 
  });

  const clearCache = () => {
    queryClient.removeQueries(["user-profile"]);
    queryClient.clear();
  };

  const value = {
    profile: query.data?.data?.result ?? null,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    clearCache,
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used inside ProfileProvider");
  }
  return context;
};
