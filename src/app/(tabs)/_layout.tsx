import { Tabs } from "expo-router";
import { Text, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import { Walkthrough } from "@/components/Walkthrough";
import { Brand, FontFamily } from "@/constants/brand";

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <Text
      style={{
        fontFamily: focused ? FontFamily.semibold : FontFamily.medium,
        color: focused ? Brand.white : Brand.muted,
        fontSize: 10,
        textAlign: "center",
      }}
    >
      {label}
    </Text>
  );
}

export default function TabsLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: Brand.navy }}>
      <AppHeader />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: Brand.navyDeep,
            borderTopColor: Brand.line,
            height: 64,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarActiveTintColor: Brand.cobalt,
          tabBarInactiveTintColor: Brand.muted,
          tabBarIcon: () => null,
          tabBarIconStyle: { display: "none", height: 0, width: 0 },
        }}
      >
        <Tabs.Screen
          name="explore"
          options={{
            title: "Explore",
            tabBarLabel: ({ focused }) => <TabLabel label="Explore" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="compare"
          options={{
            title: "Here vs. Home",
            tabBarLabel: ({ focused }) => <TabLabel label="Here vs Home" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="map"
          options={{
            title: "3D Map & Jobs",
            tabBarLabel: ({ focused }) => <TabLabel label="Map" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="ar"
          options={{
            title: "Street AR",
            tabBarLabel: ({ focused }) => <TabLabel label="Street AR" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="help"
          options={{
            title: "Help",
            tabBarLabel: ({ focused }) => <TabLabel label="Help" focused={focused} />,
          }}
        />
      </Tabs>
      <Walkthrough />
    </View>
  );
}
