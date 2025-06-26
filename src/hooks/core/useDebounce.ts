// src/lib/hooks/useDebounce.ts
//Tránh gọi API mỗi lần nhập ký tự (chỉ gọi khi ngừng nhập 1 giây).
import { useEffect, useState } from "react";

export default function useDebounce<T>(value: T, delay = 1500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}