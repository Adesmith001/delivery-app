import { useLocalSearchParams } from "expo-router";
import { AppShell } from "../../components/AppShell";
export default function ScreenRoute() {
  const { screen, department, id } = useLocalSearchParams<{
    screen: string;
    department?: string;
    id?: string;
  }>();
  return <AppShell screen={screen} department={department} id={id} />;
}
