import LoadingIndicator from "@design/Loading/LoadingIndicator";
import DefaultView from "@design/View/DefaultView";
import Icons from "@expo/vector-icons/Feather";
import useRole from "@functional/auth/useRole";
import { DefaultScreenOptions } from "@style/theme";
import { Tabs } from "expo-router";

const TabLayout = () => {
  const role = useRole();

  if (!role) {
    return (
      <DefaultView>
        <LoadingIndicator />
      </DefaultView>
    );
  }

  const isDocent = role === "docent";

  return (
    <Tabs screenOptions={DefaultScreenOptions}>
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="home" color={color} />,
        }}
      />
      
      {/* Student only: Scannen tab */}
      <Tabs.Screen
        name="clients"
        options={{
          title: "Scannen",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="camera" color={color} />,
          href: isDocent ? null : "/clients",
        }}
      />
      
      {/* Student only: Aanwezigheid tab */}
      <Tabs.Screen
        name="attendance"
        options={{
          title: "Aanwezigheid",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="calendar" color={color} />,
          href: isDocent ? null : "/attendance",
        }}
      />
      
      {/* Docent only: Dashboard tab */}
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="bar-chart-2" color={color} />,
          href: isDocent ? "/dashboard" : null,
        }}
      />
      
      {/* Docent only: Start Les tab */}
      <Tabs.Screen
        name="startlesson"
        options={{
          title: "Les",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="play-circle" color={color} />,
          href: isDocent ? "/startlesson" : null,
        }}
      />
      
      <Tabs.Screen
        name="settings"
        options={{
          title: "Instellingen",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="settings" color={color} />,
        }}
      />
    </Tabs>
  );
};

export default TabLayout;
