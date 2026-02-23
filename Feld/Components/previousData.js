import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator, 
  RefreshControl,
  Dimensions,
  TouchableOpacity
} from 'react-native';
import moment from 'moment';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const API_URL = 'http://167.172.67.245:5000/getdata';

const PreviousData = ({ navigation }) => {
  const [last7DaysData, setLast7DaysData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPreviousData = async () => {
    try {
      const response = await axios.get(API_URL);
      const allData = response.data;
      
      // Get today + 6 previous days (total 7)
      const last7Days = Array.from({ length: 7 }, (_, i) =>
        moment().subtract(i, 'days').format('YYYY-MM-DD')
      ).reverse();
      
      const result = last7Days.map((date) => {
        const dayData = allData[date] || {};
        const steps = dayData.steps || 0;
        const fallEvents = dayData.fall_events || {};
        const fallCount = Object.keys(fallEvents).length;
        
        return { 
          date, 
          steps, 
          fallCount,
          dayName: moment(date).format('dddd'),
          displayDate: moment(date).format('MMM DD'),
          isToday: moment(date).isSame(moment(), 'day')
        };
      });
      
      setLast7DaysData(result);
    } catch (error) {
      console.error('❌ Failed to fetch previous data:', error);
      setLast7DaysData([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPreviousData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPreviousData();
  };

  const getTotalSteps = () => {
    return last7DaysData.reduce((total, item) => total + item.steps, 0);
  };

  const getTotalFalls = () => {
    return last7DaysData.reduce((total, item) => total + item.fallCount, 0);
  };

  const getStepsColor = (steps) => {
    if (steps >= 10000) return '#4CAF50';
    if (steps >= 5000) return '#FF9800';
    return '#9E9E9E';
  };

  const getFallsColor = (falls) => {
    if (falls === 0) return '#4CAF50';
    if (falls <= 2) return '#FF9800';
    return '#F44336';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Loading your activity data...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <LinearGradient
        colors={['#6366F1', '#8B5CF6']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Weekly Activity Summary</Text>
        <Text style={styles.headerSubtitle}>Last 7 Days Overview</Text>
      </LinearGradient>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryIconContainer}>
            <Text style={styles.summaryIcon}>👣</Text>
          </View>
          <Text style={styles.summaryValue}>{getTotalSteps().toLocaleString()}</Text>
          <Text style={styles.summaryLabel}>Total Steps</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <View style={styles.summaryIconContainer}>
            <Text style={styles.summaryIcon}>⚠️</Text>
          </View>
          <Text style={styles.summaryValue}>{getTotalFalls()}</Text>
          <Text style={styles.summaryLabel}>Total Falls</Text>
        </View>
      </View>

      {/* Daily Data Cards */}
      <View style={styles.dailyContainer}>
        <Text style={styles.sectionTitle}>Daily Breakdown</Text>
        
        {last7DaysData.map((item, index) => (
          <TouchableOpacity key={index} style={styles.dayCard} activeOpacity={0.7}>
            <View style={styles.dayHeader}>
              <View style={styles.dateContainer}>
                <Text style={[styles.dayName, item.isToday && styles.todayText]}>
                  {item.dayName}
                </Text>
                <Text style={[styles.displayDate, item.isToday && styles.todayText]}>
                  {item.displayDate}
                </Text>
                {item.isToday && <Text style={styles.todayBadge}>Today</Text>}
              </View>
            </View>
            
            <View style={styles.metricsContainer}>
              <View style={styles.metricItem}>
                <View style={styles.metricIcon}>
                  <Text style={styles.metricEmoji}>👣</Text>
                </View>
                <View style={styles.metricContent}>
                  <Text style={[styles.metricValue, { color: getStepsColor(item.steps) }]}>
                    {item.steps.toLocaleString()}
                  </Text>
                  <Text style={styles.metricLabel}>Steps</Text>
                </View>
              </View>
              
              <View style={styles.metricItem}>
                <View style={styles.metricIcon}>
                  <Text style={styles.metricEmoji}>⚠️</Text>
                </View>
                <View style={styles.metricContent}>
                  <Text style={[styles.metricValue, { color: getFallsColor(item.fallCount) }]}>
                    {item.fallCount}
                  </Text>
                  <Text style={styles.metricLabel}>Falls</Text>
                </View>
              </View>
            </View>
            
            {/* Progress Bar for Steps */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${Math.min((item.steps / 10000) * 100, 100)}%`,
                      backgroundColor: getStepsColor(item.steps)
                    }
                  ]} 
                />
              </View>
              <Text style={styles.progressText}>
                {Math.round((item.steps / 10000) * 100)}% of 10K goal
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  header: {
    padding: 24,
    paddingTop: 60,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E2E8F0',
    opacity: 0.9,
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryIcon: {
    fontSize: 24,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  dailyContainer: {
    padding: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 16,
  },
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  dayHeader: {
    marginBottom: 16,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  displayDate: {
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  todayText: {
    color: '#6366F1',
  },
  todayBadge: {
    backgroundColor: '#6366F1',
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  metricIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  metricEmoji: {
    fontSize: 20,
  },
  metricContent: {
    flex: 1,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
  },
});

export default PreviousData;