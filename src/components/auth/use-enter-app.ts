import { useRouter } from "expo-router";

export function useEnterApp() {
  const router = useRouter();
  return () => {
    if (router.canDismiss()) router.dismissAll();
    router.replace("/home");
  };
}
