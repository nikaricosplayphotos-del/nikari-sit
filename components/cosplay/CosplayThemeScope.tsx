"use client";

import { useEffect } from "react";
import { cosplayThemeClass } from "./cosplayUi";
import "./cosplay-mobile.css";

type CosplayThemeScopeProps = {
  children: React.ReactNode;
};

export function CosplayThemeScope({ children }: CosplayThemeScopeProps) {
  useEffect(() => {
    document.documentElement.classList.add(cosplayThemeClass);
    return () => {
      document.documentElement.classList.remove(cosplayThemeClass);
    };
  }, []);

  return children;
}
