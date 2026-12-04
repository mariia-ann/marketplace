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
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useBasketStore } from '@/src/state/useBasketStore';
import Colors from '@/constants/Colors';

function renderLabel(title: string, focused: boolean) {
  return (
    <Text
      style={{
        fontSize: 11,
        fontFamily: focused ? 'ManropeBold' : 'Manrope',
        color: focused ? Colors.softPurple : Colors.blackMain,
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
    <View style={styles.basketOuterShadow}>
      {/* Separate inner view with overflow: hidden so the BlurView is clipped to a circle */}
      <View style={styles.basketCircleClip}>
        <BlurView
          tint='light'
          intensity={90}
          experimentalBlurMethod='dimezisBlurView'
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: 'rgba(255, 255, 255, 0.78)' },
            Platform.OS === 'web'
              ? ({
                  backdropFilter: 'blur(24px)',
                  WebkitBackdropFilter: 'blur(24px)',
                } as any)
              : {},
          ]}
        />
        <Handbag
          size={32}
          color={focused ? Colors.softPurple : Colors.blackMain}
          weight={focused ? 'regular' : 'thin'}
        />
      </View>

      {itemsCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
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
          tabBarActiveTintColor: '#8E6CEF',
          tabBarInactiveTintColor: '#170F2B',
          headerShown: false,
          headerShadowVisible: false,
          tabBarBackground: () => (
            <View style={styles.tabBarBlurWrapper}>
              <BlurView
                tint='light'
                intensity={Platform.OS === 'android' ? 85 : 90}
                experimentalBlurMethod='dimezisBlurView'
                style={[
                  StyleSheet.absoluteFill,
                  {
                    // High-opacity white tint creates the milky frost from your screenshot
                    backgroundColor: 'rgba(255, 255, 255, 0.4)',
                  },
                  Platform.OS === 'web'
                    ? ({
                        backdropFilter: 'blur(24px)',
                        WebkitBackdropFilter: 'blur(24px)',
                      } as any)
                    : {},
                ]}
              />
            </View>
          ),
          tabBarStyle: {
            position: 'absolute',
            bottom: Platform.OS === 'ios' ? 24 : 20,
            left: 14,
            right: 14,
            height: 72,
            borderTopWidth: 0,
            backgroundColor: 'transparent',
            // Keep elevation 0 on Android so it doesn't render a gray rectangle behind transparent blur
            elevation: 0,
            shadowColor: '#48238F',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.12,
            paddingBottom: Platform.OS === 'ios' ? 8 : 10,
            paddingTop: 10,
          },
        }}
      >
        <Tabs.Screen
          name='index'
          options={{
            title: 'Головна',
            tabBarLabel: ({ focused }) => renderLabel('Головна', focused),
            tabBarIcon: ({ focused }) => (
              <House
                color={focused ? '#8E6CEF' : '#170F2B'}
                size={28}
                weight={focused ? 'regular' : 'thin'}
              />
            ),
          }}
        />
        <Tabs.Screen
          name='search'
          options={{
            title: 'Каталог',
            tabBarLabel: ({ focused }) => renderLabel('Каталог', focused),
            tabBarIcon: ({ focused }) => (
              <MagnifyingGlass
                color={focused ? '#8E6CEF' : '#170F2B'}
                size={28}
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
            tabBarLabel: ({ focused }) => renderLabel('Обрані', focused),
            tabBarIcon: ({ focused }) => (
              <Heart
                color={focused ? '#8E6CEF' : '#170F2B'}
                size={28}
                weight={focused ? 'regular' : 'thin'}
              />
            ),
          }}
        />
        <Tabs.Screen
          name='profile'
          options={{
            title: 'Профіль',
            tabBarLabel: ({ focused }) => renderLabel('Профіль', focused),
            tabBarIcon: ({ focused }) => (
              <User
                color={focused ? '#8E6CEF' : '#170F2B'}
                size={28}
                weight={focused ? 'regular' : 'thin'}
              />
            ),
          }}
        />
        <Tabs.Screen
          name='category'
          options={{
            href: null,
          }}
        />
      </Tabs>
    </RequireAuth>
  );
}

const styles = StyleSheet.create({
  tabBarBlurWrapper: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },
  basketOuterShadow: {
    position: 'absolute',
    top: -34,
    width: 66,
    height: 66,
    shadowColor: '#48238F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    elevation: 6,
  },
  basketCircleClip: {
    flex: 1,
    borderRadius: 33,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.9)',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#6831D0',
    borderRadius: 11,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'ManropeBold',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
