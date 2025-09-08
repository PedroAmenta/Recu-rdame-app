import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import FacesScreen from '../screens/FacesScreen';
import ActivityScreen from '../screens/ActivityScreen';
import StatsScreen from '../screens/StatsScreen';
import { colors } from '../lib/theme';

const Tab = createBottomTabNavigator();
export default function Tabs() {
  return (
    <Tab.Navigator screenOptions={{ tabBarActiveTintColor: colors.primary }}>
      <Tab.Screen name="Rostros" component={FacesScreen} />
      <Tab.Screen name="Actividad" component={ActivityScreen} />
      <Tab.Screen name="Estadísticas" component={StatsScreen} />
    </Tab.Navigator>
  );
}
