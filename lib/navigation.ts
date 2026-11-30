import { router } from "expo-router";
export function go(screen: string, params: Record<string, string> = {}) {
  router.navigate({
    pathname: screen === "Home" ? "/" : "/[screen]",
    params: screen === "Home" ? { preview: "demo", ...params } : { screen, preview: "demo", ...params },
  });
}
