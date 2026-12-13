"use client";

import { useEffect, useState } from "react";

import { site } from "@/config/site";

export function CopyrightYear() {
  const [year, setYear] = useState<number>(site.footer.copyrightYear);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return <>{year}</>;
}