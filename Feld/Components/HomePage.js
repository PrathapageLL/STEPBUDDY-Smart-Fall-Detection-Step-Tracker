import React, { useEffect, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Vibration, 
  Animated, 
  Dimensions,
  StatusBar
} from 'react-native';
import moment from 'moment';
import axios from 'axios';

const { width, height } = Dimensions.get('window');
const API_URL = 'http://167.172.67.245:5000/getdata';

const HomePage = ({ navigation }) => {
  const [currentTime, setCurrentTime] = useState(moment().format('hh:mm:ss A'));
  const [currentDate, setCurrentDate] = useState(moment().format('YYYY-MM-DD'));
  const [stepCount, setStepCount] = useState(0);
  const [fallDetected, setFallDetected] = useState(false);
  const lastFallCount = useRef(0);
  
  // Animation values
  const walkingAnimation = useRef(new Animated.Value(0)).current;
  const fallAnimation = useRef(new Animated.Value(0)).current;
  const pulseAnimation = useRef(new Animated.Value(1)).current;

  // Walking animation
  useEffect(() => {
    if (!fallDetected) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(walkingAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(walkingAnimation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [fallDetected, walkingAnimation]);

  // Fall animation
  useEffect(() => {
    if (fallDetected) {
      walkingAnimation.stopAnimation();
      
      Animated.timing(fallAnimation, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnimation, {
            toValue: 1.3,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnimation, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      fallAnimation.setValue(0);
      pulseAnimation.setValue(1);
    }
  }, [fallDetected, fallAnimation, pulseAnimation, walkingAnimation]);

  // Time update
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(moment().format('hh:mm:ss A'));
      setCurrentDate(moment().format('YYYY-MM-DD'));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Data fetching
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(API_URL);
        const today = moment().format('YYYY-MM-DD');
        const todayData = response.data[today];
        
        if (todayData) {
          if (typeof todayData.steps === 'number') {
            setStepCount(todayData.steps);
          }
          
          const fallEvents = todayData.fall_events || {};
          const currentFallCount = Object.keys(fallEvents).length;
          
          if (currentFallCount > lastFallCount.current) {
            setFallDetected(true);
            const vibrationPattern = [0, 500, 500];
            Vibration.vibrate(vibrationPattern, true);
            
            setTimeout(() => {
              Vibration.cancel();
              setFallDetected(false);
            }, 10000);
          }
          
          lastFallCount.current = currentFallCount;
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
        setStepCount(0);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [currentDate]);

  // Character Component
  const DetailedOldMan = () => {
    // Walking animations
    const leftLegRotation = walkingAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: ['10deg', '-10deg'],
    });

    const rightLegRotation = walkingAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: ['-10deg', '10deg'],
    });

    const leftArmRotation = walkingAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: ['-5deg', '5deg'],
    });

    const rightArmRotation = walkingAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: ['5deg', '-5deg'],
    });

    const walkBounce = walkingAnimation.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0, -3, 0],
    });

    // Fall animation
    const fallRotation = fallAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '90deg'],
    });

    const fallTranslateY = fallAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 30],
    });

    if (fallDetected) {
      return (
        <Animated.View style={[
          styles.characterContainer,
          {
            transform: [
              { translateY: fallTranslateY },
              { rotate: fallRotation },
            ],
          },
        ]}>
          <View style={styles.oldManBody}>
            {/* Head */}
            <View style={styles.head}>
              <View style={styles.hair} />
              <View style={styles.face}>
                <View style={styles.eyeLeft} />
                <View style={styles.eyeRight} />
                <View style={styles.mouth} />
              </View>
              <View style={styles.beard} />
            </View>
            
            {/* Body */}
            <View style={styles.torso}>
              <View style={styles.shirt} />
              <View style={styles.vest} />
            </View>
            
            {/* Arms */}
            <View style={styles.leftArm} />
            <View style={styles.rightArm} />
            
            {/* Legs */}
            <View style={styles.leftLeg} />
            <View style={styles.rightLeg} />
            
            {/* Cane */}
            <View style={styles.cane} />
          </View>
        </Animated.View>
      );
    }

    return (
      <Animated.View style={[
        styles.characterContainer,
        {
          transform: [{ translateY: walkBounce }],
        },
      ]}>
        <View style={styles.oldManBody}>
          {/* Head */}
          <View style={styles.head}>
            <View style={styles.hair} />
            <View style={styles.face}>
              <View style={styles.eyeLeft} />
              <View style={styles.eyeRight} />
              <View style={styles.mouth} />
            </View>
            <View style={styles.beard} />
          </View>
          
          {/* Body */}
          <View style={styles.torso}>
            <View style={styles.shirt} />
            <View style={styles.vest} />
          </View>
          
          {/* Arms */}
          <Animated.View style={[
            styles.leftArm,
            { transform: [{ rotate: leftArmRotation }] },
          ]} />
          <Animated.View style={[
            styles.rightArm,
            { transform: [{ rotate: rightArmRotation }] },
          ]} />
          
          {/* Legs */}
          <Animated.View style={[
            styles.leftLeg,
            { transform: [{ rotate: leftLegRotation }] },
          ]} />
          <Animated.View style={[
            styles.rightLeg,
            { transform: [{ rotate: rightLegRotation }] },
          ]} />
          
          {/* Cane */}
          <View style={styles.cane} />
        </View>
      </Animated.View>
    );
  };

  const handleNavigate = () => {
    if (navigation && navigation.navigate) {
      navigation.navigate('LineGraphPage');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2c3e50" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>👴 Elder Care Monitor</Text>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Time Card */}
        <View style={styles.timeCard}>
          <Text style={styles.time}>{currentTime}</Text>
          <Text style={styles.date}>{currentDate}</Text>
        </View>

        {/* Character Display */}
        <View style={styles.characterSection}>
          <DetailedOldMan />
          <Text style={styles.statusText}>
            {fallDetected ? '🚨 Emergency!' : '✅ Walking Safely'}
          </Text>
        </View>

        {/* Status Cards */}
        <View style={styles.statusRow}>
          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>👣</Text>
            <Text style={styles.statusLabel}>Steps</Text>
            <Text style={styles.statusValue}>{stepCount}</Text>
          </View>

          <View style={[
            styles.statusCard,
            { backgroundColor: fallDetected ? '#e74c3c' : '#2ecc71' }
          ]}>
            <Animated.Text style={[
              styles.statusIcon,
              { transform: [{ scale: fallDetected ? pulseAnimation : 1 }] },
            ]}>
              {fallDetected ? '⚠️' : '💚'}
            </Animated.Text>
            <Text style={styles.statusLabel}>Health</Text>
            <Text style={styles.statusValue}>
              {fallDetected ? 'Alert' : 'Good'}
            </Text>
          </View>
        </View>

        {/* Emergency Alert */}
        {fallDetected && (
          <Animated.View style={[
            styles.alertBox,
            { transform: [{ scale: pulseAnimation }] },
          ]}>
            <Text style={styles.alertText}>🚨 FALL DETECTED!</Text>
            <Text style={styles.alertSubtext}>Emergency response activated</Text>
          </Animated.View>
        )}

        {/* Navigation Button */}
       
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#2c3e50',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  mainContent: {
    flex: 1,
    padding: 20,
  },
  timeCard: {
    backgroundColor: '#3498db',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  time: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  date: {
    fontSize: 16,
    color: '#ffffff',
    opacity: 0.9,
  },
  characterSection: {
    height: 250,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  characterContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  oldManBody: {
    width: 80,
    height: 140,
    position: 'relative',
  },
  // Head components
  head: {
    position: 'absolute',
    top: 0,
    left: 25,
    width: 30,
    height: 30,
  },
  hair: {
    width: 30,
    height: 15,
    backgroundColor: '#bdc3c7',
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    position: 'absolute',
    top: 0,
  },
  face: {
    width: 30,
    height: 25,
    backgroundColor: '#f4d1ae',
    borderRadius: 15,
    position: 'absolute',
    top: 5,
  },
  eyeLeft: {
    width: 3,
    height: 3,
    backgroundColor: '#2c3e50',
    borderRadius: 2,
    position: 'absolute',
    top: 8,
    left: 8,
  },
  eyeRight: {
    width: 3,
    height: 3,
    backgroundColor: '#2c3e50',
    borderRadius: 2,
    position: 'absolute',
    top: 8,
    right: 8,
  },
  mouth: {
    width: 6,
    height: 2,
    backgroundColor: '#c0392b',
    borderRadius: 1,
    position: 'absolute',
    top: 16,
    left: 12,
  },
  beard: {
    width: 20,
    height: 8,
    backgroundColor: '#ecf0f1',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    position: 'absolute',
    bottom: -3,
    left: 5,
  },
  // Body components
  torso: {
    position: 'absolute',
    top: 35,
    left: 27,
    width: 26,
    height: 40,
  },
  shirt: {
    width: 26,
    height: 40,
    backgroundColor: '#3498db',
    borderRadius: 5,
  },
  vest: {
    width: 20,
    height: 30,
    backgroundColor: '#2c3e50',
    borderRadius: 3,
    position: 'absolute',
    top: 3,
    left: 3,
  },
  // Arms
  leftArm: {
    width: 6,
    height: 30,
    backgroundColor: '#f4d1ae',
    borderRadius: 3,
    position: 'absolute',
    top: 40,
    left: 18,
    transformOrigin: 'top center',
  },
  rightArm: {
    width: 6,
    height: 30,
    backgroundColor: '#f4d1ae',
    borderRadius: 3,
    position: 'absolute',
    top: 40,
    right: 18,
    transformOrigin: 'top center',
  },
  // Legs
  leftLeg: {
    width: 8,
    height: 35,
    backgroundColor: '#34495e',
    borderRadius: 4,
    position: 'absolute',
    top: 75,
    left: 30,
    transformOrigin: 'top center',
  },
  rightLeg: {
    width: 8,
    height: 35,
    backgroundColor: '#34495e',
    borderRadius: 4,
    position: 'absolute',
    top: 75,
    right: 30,
    transformOrigin: 'top center',
  },
  // Cane
  cane: {
    width: 3,
    height: 50,
    backgroundColor: '#8b4513',
    borderRadius: 2,
    position: 'absolute',
    top: 45,
    right: 10,
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 10,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statusCard: {
    flex: 1,
    backgroundColor: '#2ecc71',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  statusLabel: {
    fontSize: 12,
    color: '#ffffff',
    opacity: 0.9,
    marginBottom: 5,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  alertBox: {
    backgroundColor: '#e74c3c',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  alertText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
  },
  alertSubtext: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
  },
  navButton: {
    backgroundColor: '#9b59b6',
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});

export default HomePage;