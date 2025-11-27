import useAuth from "./useAuth";

const useUser = () => {
  const { auth } = useAuth();
  if (!auth || !auth.user) {
    return null;
  }
  return auth.user;
};

export default useUser;
