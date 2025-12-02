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
      
      {/* Student only: Check In/Out tab */}
      <Tabs.Screen
        name="clients"
        options={{
          title: "Check In",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="calendar" color={color} />,
          href: isDocent ? null : "/clients",
        }}
      />
      
      {/* Student only: Mijn Aanwezigheden tab */}
      <Tabs.Screen
        name="projects"
        options={{
          title: "Mijn Aanwezigheden",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="list" color={color} />,
          href: isDocent ? null : "/projects",
        }}
      />
      
      {/* Docent only: Lessen tab */}
      <Tabs.Screen
        name="lessons"
        options={{
          title: "Lessen",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="book-open" color={color} />,
          href: isDocent ? "/lessons" : null,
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
