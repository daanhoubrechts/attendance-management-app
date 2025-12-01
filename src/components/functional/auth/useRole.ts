import useUser from "./useUser";

const useRole = () => {
  const user = useUser();
  
  if (!user) {
    return null;
  }

  return user.role as "student" | "docent";
};

export default useRole;
