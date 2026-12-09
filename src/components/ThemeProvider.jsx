import { useLayoutEffect, useState } from "react";
import { applyTheme, getInitialTheme } from "../script/script.js";
import { ThemeContext } from "../context/ThemeContext.js";

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
