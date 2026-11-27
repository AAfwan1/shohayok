
"use client";

import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { getCurrentUser } from "@/redux/features/auth/authSlice";

export default function AuthInitializer() {
  const dispatch = useDispatch();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;
    dispatch(getCurrentUser());
  }, [dispatch]);

  return null;
}
