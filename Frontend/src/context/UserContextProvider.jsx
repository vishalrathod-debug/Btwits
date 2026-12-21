import { useCallback, useEffect, useState } from "react";
import UserContext from "./UserContext";
import { getMe } from "../services/api";

const loadUser = async () => getMe();

const UserContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  // 🔥 fetch user (used in login also)
  const fetchUser = useCallback(async () => {
    try {
      const data = await loadUser();
      setUser(data);
      return true;
    } catch (err) {
      console.log("Auth error:", err);
      setUser(null);
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    let isMounted = true;

    loadUser()
      .then((data) => {
        if (isMounted) setUser(data);
      })
      .catch((err) => {
        if (isMounted) setUser(null);
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loading, fetchUser }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserContextProvider;