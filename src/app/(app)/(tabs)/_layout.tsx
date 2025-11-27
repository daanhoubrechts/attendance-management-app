import Icons from "@expo/vector-icons/Feather";
import { DefaultScreenOptions } from "@style/theme";
import { Tabs } from "expo-router";

const TabLayout = () => {
  return (
    <Tabs screenOptions={DefaultScreenOptions}>
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="projects"
        options={{
          title: "Aanwezigheid",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="calendar" color={color} />,
        }}
      />
      <Tabs.Screen
        name="clients"
        options={{
          title: "Scannen",
          tabBarIcon: ({ color, size }) => <Icons size={size} name="camera" color={color} />,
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
