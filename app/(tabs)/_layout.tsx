import { RequireAuth } from '@/src/features/auth/guards';
import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';

import {
  Handbag,
  Heart,
  House,
  MagnifyingGlass,
  User,
} from 'phosphor-react-native';
import { ColorValue, Platform, StyleSheet, Text, View } from 'react-native';
import { useBasketStore } from '@/src/state/useBasketStore';
import Colors from '@/constants/Colors';

function renderLabel(title: string, focused: boolean, color: ColorValue) {
  return (
    <Text
      style={{
        fontSize: 11,
        fontFamily: focused ? 'ManropeBold' : 'Manrope',
        color: focused ? color : Colors.blackMain,
        marginTop: 2,
      }}
    >
      {title}
    </Text>
  );
}

function BasketTabIcon({ focused }: { focused: boolean }) {
  const itemsCount = useBasketStore((state) => state.items.length);

  return (
    <View
      style={{
        position: 'absolute',
        top: -30,
        borderRadius: 35,
        backgroundColor: 'transparent',
        width: 60,
        height: 60,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 4.65,
        elevation: 4,
      }}
    >
      <BlurView
        pointerEvents='none'
        tint='light'
        intensity={40}
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: 35,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
          },
        ]}
      >
        <Handbag
          size={32}
          color={focused ? Colors.softPurple : Colors.blackMain}
          weight={focused ? 'regular' : 'thin'}
        />
      </BlurView>
      {itemsCount > 0 && (
        <View
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            backgroundColor: '#6831D0',
            borderRadius: 10,
            minWidth: 20,
            height: 20,
            paddingHorizontal: 4,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1.5,
            borderColor: '#FFFFFF',
          }}
        >
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 11,
              fontFamily: 'ManropeBold',
              fontWeight: 'bold',
              textAlign: 'center',
            }}
          >
            {itemsCount > 9 ? '9+' : itemsCount}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function TabLayout() {
  return (
    <RequireAuth to='/auth/login'>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.softPurple,
          tabBarInactiveTintColor: Colors.blackMain,
          headerShown: false,
          headerShadowVisible: false,
          tabBarLabelStyle: styles.outerTabBarLabel,
          tabBarStyle: styles.outerTabBar,
          tabBarBackground: () => (
            <BlurView
              tint='light'
              intensity={Platform.OS === 'android' ? 60 : 40}
              blurMethod='dimezisBlurView'
              style={[
                StyleSheet.absoluteFill,
                {
                  overflow: 'hidden',
                  backgroundColor:
                    Platform.OS === 'web'
                      ? 'rgba(255, 255, 255, 0.65)'
                      : 'rgba(255, 255, 255, 0)',
                  borderWidth: 1,
                  borderRadius: 10,
                  borderColor: 'rgba(255, 255, 255, 0)',
                },
                Platform.OS === 'web'
                  ? ({
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                    } as any)
                  : {},
              ]}
            />
          ),
        }}
      >
        <Tabs.Screen
          name='index'
          options={{
            title: 'Головна',
            tabBarLabel: ({ focused, color }) =>
              renderLabel('Головна', focused, color),
            tabBarIcon: ({ focused }) => (
              <House
                color={focused ? Colors.softPurple : Colors.blackMain}
                size={32}
                weight={focused ? 'regular' : 'thin'}
              />
            ),
          }}
        />
        <Tabs.Screen
          name='search'
          options={{
            title: 'Каталог',
            tabBarLabel: ({ focused, color }) =>
              renderLabel('Каталог', focused, color),
            tabBarIcon: ({ focused }) => (
              <MagnifyingGlass
                color={focused ? Colors.softPurple : Colors.blackMain}
                size={32}
                weight={focused ? 'regular' : 'thin'}
              />
            ),
          }}
        />
        <Tabs.Screen
          name='basket'
          options={{
            tabBarLabel: () => null,
            tabBarIcon: ({ focused }) => <BasketTabIcon focused={focused} />,
          }}
        />
        <Tabs.Screen
          name='favorite'
          options={{
            title: 'Обрані',
            tabBarLabel: ({ focused, color }) =>
              renderLabel('Обрані', focused, color),
            tabBarIcon: ({ focused }) => (
              <Heart
                color={focused ? Colors.softPurple : Colors.blackMain}
                size={32}
                weight={focused ? 'regular' : 'thin'}
              />
            ),
          }}
        />
        <Tabs.Screen
          name='profile'
          options={{
            title: 'Профіль',
            tabBarLabel: ({ focused, color }) =>
              renderLabel('Профіль', focused, color),
            tabBarIcon: ({ focused }) => (
              <User
                color={focused ? Colors.softPurple : Colors.blackMain}
                size={32}
                weight={focused ? 'regular' : 'thin'}
              />
            ),
          }}
        />
      </Tabs>
    </RequireAuth>
  );
}

const styles = StyleSheet.create({
  outerTabBarLabel: {
    fontSize: 12,
    fontFamily: 'Manrope',
  },
  outerTabBar: {
    backgroundColor: 'transparent',
    borderRadius: 10,
    boxShadow: '0px 1px 2px 0px #FFFFFF1A inset, 0px -1px 16px 0px #48238F2E',
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 50,
    height: 72,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 8 : 10,
  },
});