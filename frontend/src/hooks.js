import { useEffect, useState } from "react";

export function useHashCode() {
  const [code, setCode] = useState(location.hash.slice(1));

  useEffect(() => {
    const onChange = () => setCode(location.hash.slice(1));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return code;
}