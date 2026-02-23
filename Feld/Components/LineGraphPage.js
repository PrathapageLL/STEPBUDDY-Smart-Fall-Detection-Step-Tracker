import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Svg, { Line, Circle, Polyline, Text as SvgText, Defs, LinearGradient, Stop, Path } from 'react-native-svg';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

function LineGraphPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    average: 0,
    best: 0,
    months: 0,
  });

  // Chart dimensions
  const chartWidth = screenWidth - 80;
  const chartHeight = 250;
  const chartPadding = 40;

  // Fetch data from API
  useEffect(() => {
    const fetchStepsData = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://167.172.67.245:5000/getsteps');
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const rawData = await response.json();
        
        // Transform data for chart
        const transformedData = Object.entries(rawData).map(([key, value], index) => {
          const [month, year] = key.split('-');
          const monthNames = [
            'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
          ];
          
          return {
            value: value,
            label: `${monthNames[parseInt(month) - 1]}`,
            fullLabel: `${monthNames[parseInt(month) - 1]} ${year}`,
            monthNum: parseInt(month),
            year: parseInt(year),
          };
        });
        
        // Sort by year and month
        transformedData.sort((a, b) => {
          if (a.year !== b.year) return a.year - b.year;
          return a.monthNum - b.monthNum;
        });
        
        // Calculate stats
        const total = transformedData.reduce((sum, item) => sum + item.value, 0);
        const average = Math.round(total / transformedData.length);
        const best = Math.max(...transformedData.map(item => item.value));
        
        setStats({
          total,
          average,
          best,
          months: transformedData.length,
        });
        
        setData(transformedData);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching steps data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStepsData();
  }, []);

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // You can add actual retry logic here
    }, 1000);
  };

  // Create chart points
  const createChartPoints = () => {
    if (data.length === 0) return [];
    
    const maxValue = Math.max(...data.map(item => item.value));
    const minValue = Math.min(...data.map(item => item.value));
    const valueRange = maxValue - minValue || 1;
    
    return data.map((item, index) => {
      const x = chartPadding + (index * (chartWidth - 2 * chartPadding)) / Math.max(data.length - 1, 1);
      const y = chartHeight - chartPadding - ((item.value - minValue) / valueRange) * (chartHeight - 2 * chartPadding);
      return { x, y, value: item.value, label: item.label, fullLabel: item.fullLabel };
    });
  };

  const chartPoints = createChartPoints();

  const StatCard = ({ title, value, color }) => (
    <View style={[styles.statCard, { backgroundColor: color }]}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );

  const CustomLineChart = () => {
    if (chartPoints.length === 0) return null;

    const pathData = chartPoints.map((point, index) => 
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ');

    // Create area path for gradient fill
    const areaPath = `${pathData} L ${chartPoints[chartPoints.length - 1].x} ${chartHeight - chartPadding} L ${chartPoints[0].x} ${chartHeight - chartPadding} Z`;

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Monthly Steps Progress</Text>
        <Svg height={chartHeight + 50} width={chartWidth + 40}>
          <Defs>
            <LinearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
              <Stop offset="100%" stopColor="#3B82F6" stopOpacity="0.05" />
            </LinearGradient>
          </Defs>
          
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map(i => {
            const y = chartPadding + (i * (chartHeight - 2 * chartPadding)) / 4;
            return (
              <Line
                key={i}
                x1={chartPadding}
                y1={y}
                x2={chartWidth - chartPadding}
                y2={y}
                stroke="#F3F4F6"
                strokeWidth="1"
              />
            );
          })}
          
          {/* Area fill */}
          <Path
            d={areaPath}
            fill="url(#grad)"
          />
          
          {/* Main line */}
          <Polyline
            points={chartPoints.map(p => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="#3B82F6"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          {/* Data points */}
          {chartPoints.map((point, index) => (
            <Circle
              key={index}
              cx={point.x}
              cy={point.y}
              r="6"
              fill="#3B82F6"
              stroke="white"
              strokeWidth="2"
            />
          ))}
          
          {/* X-axis labels */}
          {chartPoints.map((point, index) => (
            <SvgText
              key={index}
              x={point.x}
              y={chartHeight - 10}
              fontSize="12"
              fill="#6B7280"
              textAnchor="middle"
            >
              {point.label}
            </SvgText>
          ))}
          
          {/* Y-axis labels */}
          {[0, 1, 2, 3, 4].map(i => {
            const maxVal = Math.max(...data.map(item => item.value));
            const minVal = Math.min(...data.map(item => item.value));
            const value = minVal + (i * (maxVal - minVal)) / 4;
            const y = chartHeight - chartPadding - (i * (chartHeight - 2 * chartPadding)) / 4;
            
            return (
              <SvgText
                key={i}
                x={25}
                y={y + 4}
                fontSize="10"
                fill="#6B7280"
                textAnchor="middle"
              >
                {Math.round(value)}
              </SvgText>
            );
          })}
        </Svg>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.mainTitle}>Steps Analytics</Text>
          <Text style={styles.subtitle}>Track your monthly progress</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading your data...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.mainTitle}>Steps Analytics</Text>
          <Text style={styles.subtitle}>Track your monthly progress</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error!</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (data.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.mainTitle}>Steps Analytics</Text>
          <Text style={styles.subtitle}>Track your monthly progress</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No data available</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.mainTitle}>Steps Analytics</Text>
        <Text style={styles.subtitle}>Track your monthly progress</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <StatCard
          title="Total Steps"
          value={stats.total.toLocaleString()}
          color="#3B82F6"
        />
        <StatCard
          title="Average"
          value={stats.average.toLocaleString()}
          color="#10B981"
        />
        <StatCard
          title="Best Month"
          value={stats.best.toLocaleString()}
          color="#8B5CF6"
        />
        <StatCard
          title="Months"
          value={stats.months.toString()}
          color="#F59E0B"
        />
      </View>

      {/* Custom Chart */}
      <CustomLineChart />

      {/* Data Table */}
      <View style={styles.tableContainer}>
        <Text style={styles.tableTitle}>Monthly Breakdown</Text>
        {data.map((item, index) => {
          const maxSteps = Math.max(...data.map(d => d.value));
          const progressPercent = (item.value / maxSteps) * 100;
          
          return (
            <View key={index} style={styles.tableRow}>
              <View style={styles.tableRowContent}>
                <Text style={styles.monthText}>{item.fullLabel}</Text>
                <Text style={styles.stepsText}>{item.value.toLocaleString()}</Text>
              </View>
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View 
                    style={[styles.progressFill, { width: `${progressPercent}%` }]}
                  />
                </View>
                <Text style={styles.progressText}>{Math.round(progressPercent)}%</Text>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
  },
  mainTitle: {
    fontSize: Math.min(screenWidth * 0.08, 32),
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Math.min(screenWidth * 0.045, 18),
    color: '#6B7280',
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 15,
  },
  statCard: {
    flex: 1,
    minWidth: (screenWidth - 60) / 2 - 7.5,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statTitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
  },
  chartContainer: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    alignItems: 'center',
  },
  chartTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  tableContainer: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    marginBottom: 30,
  },
  tableTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  tableRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  tableRowContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  monthText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  stepsText: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#6B7280',
    width: 35,
    textAlign: 'right',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#EF4444',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
  },
});

export default LineGraphPage;