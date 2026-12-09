"use client";

import { useEffect } from "react";
import { ensurePiAuthOnStartup } from "@/lib/services/pi-auth";

export default function PiAutoAuth() {
  useEffect(() => {
    // Keep the UI responsive; auth is restored in the background.
    void ensurePiAuthOnStartup();
  }, []);

  return null;
}
