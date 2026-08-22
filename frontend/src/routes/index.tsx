import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { TestComponent } from "./TextComponent";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  // Prejdeme localStorage a uložím dáta, aby sme ich videli aj na obrazovke
  const getLocalStorageData = () => {
    const items: { key: string; value: string | null }[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        items.push({ key, value: localStorage.getItem(key) });
      }
    }
    return items;
  };

  useEffect(() => {
    // 1. Výpis do konzoly prehliadača (F12)
    console.log("--- OBSAH LOCALSTORAGE ---");
    if (localStorage.length === 0) {
      console.log("LocalStorage je prázdny.");
    } else {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          console.log(`${key}:`, localStorage.getItem(key));
        }
      }
    }
  }, []);

  const storageItems = getLocalStorageData();

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <TestComponent />
      <h1>Hello!</h1>
      <h2>LocalStorage obsah:</h2>
      {storageItems.length === 0 ? (
        <p>LocalStorage je zatiaľ prázdny.</p>
      ) : (
        <ul>
          {storageItems.map((item) => (
            <li key={item.key} style={{ marginBottom: "10px" }}>
              <strong>{item.key}:</strong> <code>{item.value}</code>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
