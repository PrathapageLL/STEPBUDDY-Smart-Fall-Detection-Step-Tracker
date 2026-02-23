import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

// Your existing components
import HomePage from './Components/HomePage';
import PreviousData from './Components/previousData';
import LineGraphPage from './Components/LineGraphPage';

const Tab = createBottomTabNavigator();
const { width: screenWidth } = Dimensions.get('window');

// Custom Tab Bar Component
function CustomTabBar({ state, descriptors, navigation }) {
  return (
    <View style={styles.tabBarContainer}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel || route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          // Icon mapping for your screens
          const getIconName = (routeName, focused) => {
            switch (routeName) {
              case 'Home':
                return focused ? 'home' : 'home-outline';
              case 'Data':
                return focused ? 'grid' : 'grid-outline';
              case 'Analyze':
                return focused ? 'analytics' : 'analytics-outline';
              case 'Previous':
                return focused ? 'time' : 'time-outline';
              default:
                return 'circle';
            }
          };

          return (
            <TouchableOpacity
              key={index}
              style={styles.tabItem}
              onPress={onPress}
              activeOpacity={0.7}
            >
              {isFocused && <View style={styles.activeIndicator} />}
              <View
                style={[
                  styles.tabButton,
                  isFocused && styles.activeTabButton
                ]}
              >
                <View style={[
                  styles.iconContainer,
                  isFocused && styles.activeIconContainer
                ]}>
                  <Icon
                    name={getIconName(route.name, isFocused)}
                    size={24}
                    color={isFocused ? '#ffffff' : '#6B7280'}
                  />
                </View>
                <Text style={[
                  styles.tabLabel,
                  isFocused && styles.activeTabLabel
                ]}>
                  {label}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
        }}
        initialRouteName="Home"
      >
        <Tab.Screen 
          name="Home" 
          component={HomePage}
          options={{
            tabBarLabel: 'Home',
          }}
        />

        <Tab.Screen 
          name="Analyze" 
          component={LineGraphPage}
          options={{
            tabBarLabel: 'Analyze',
          }}
        />
        <Tab.Screen 
          name="Previous" 
          component={PreviousData}
          options={{
            tabBarLabel: 'Previous',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 0.5,
    borderTopColor: '#E5E7EB',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -6,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  tabBar: {
    flexDirection: 'row',
    height: 75,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20, // For safe area
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: -12,
    width: 32,
    height: 4,
    backgroundColor: '#3B82F6',
    borderRadius: 2,
    shadowColor: '#3B82F6',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    minWidth: 64,
  },
  activeTabButton: {
    transform: [{ scale: 1.05 }],
  },
  iconContainer: {
    padding: 8,
    borderRadius: 14,
    backgroundColor: 'transparent',
  },
  activeIconContainer: {
    backgroundColor: '#3B82F6',
    shadowColor: '#3B82F6',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6B7280',
    marginTop: 6,
    textAlign: 'center',
  },
  activeTabLabel: {
    color: '#3B82F6',
    fontWeight: '700',
    fontSize: 12,
  },
});