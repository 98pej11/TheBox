import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  useColorScheme,
} from 'react-native';
import {Colors} from '@/styles/colors';
import Footer from '@/components/Footer';
import ChevronLeft from '@/statics/icons/Calendar/chevron-left.svg';
import ChevronRight from '@/statics/icons/Calendar/chevron-right.svg';
import {useNavigation} from '@react-navigation/native';
import {getCalendarMonth} from '@/apis';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';

// 요일 헤더
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// 월 이름
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// 배지 색상 배열
const BADGE_COLORS = ['#60A5FA', '#A78BFA', '#FBBF24', '#F472B6', '#34D399'];

const Calendar = () => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [currentDate, setCurrentDate] = useState(new Date()); // 현재 날짜
  const [postCounts, setPostCounts] = useState<{[key: string]: number}>({});
  const [viewMode, setViewMode] = useState<'calendar' | 'map'>('calendar');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    // 더미 데이터 (주석 처리)
    // const m = String(month + 1).padStart(2, '0');
    // setPostCounts({
    //   [`${year}-${m}-19`]: 3,
    //   [`${year}-${m}-14`]: 1,
    //   [`${year}-${m}-07`]: 5,
    //   [`${year}-${m}-22`]: 2,
    // });

    const fetchData = async () => {
      try {
        const response = await getCalendarMonth(year, month + 1);
        const counts: {[key: string]: number} = {};
        for (const day of response.data.days) {
          counts[day.date] = day.count;
        }
        setPostCounts(counts);
      } catch (e: any) {
        setPostCounts({});
      }
    };
    fetchData();
  }, [year, month]);

  // 이전 달로 이동
  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  // 다음 달로 이동
  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // 해당 월의 날짜 배열 생성
  const generateCalendarDays = () => {
    const firstDay = new Date(year, month, 1).getDay(); // 첫째 날 요일
    const daysInMonth = new Date(year, month + 1, 0).getDate(); // 해당 월의 총 일수

    const days: (number | null)[] = [];

    // 첫째 주 빈 칸
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // 날짜 채우기
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  };

  const days = generateCalendarDays();

  // 날짜 키 생성 (YYYY-MM-DD)
  const getDateKey = (day: number) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  // 배지 색상 결정 (게시물 수에 따라)
  const getBadgeColor = (count: number) => {
    return BADGE_COLORS[count % BADGE_COLORS.length];
  };

  return (
    <SafeAreaView
      style={[styles.container, {backgroundColor: theme.background}]}>
      <View style={styles.calendarWrapper}>
        {/* 년/월 네비게이션 */}
        <View style={styles.monthNavigation}>
          <TouchableOpacity onPress={goToPrevMonth}>
            <ChevronLeft width={20} height={20} color="#C0C0C0" />
          </TouchableOpacity>
          <Text style={[styles.monthTitle, {color: theme.text}]}>
            {year} {MONTHS[month]}
          </Text>
          <TouchableOpacity onPress={goToNextMonth}>
            <ChevronRight width={20} height={20} color="#C0C0C0" />
          </TouchableOpacity>
        </View>

        {/* 요일 헤더 */}
        <View style={styles.weekdaysRow}>
          {WEEKDAYS.map((day, index) => (
            <Text
              key={index}
              style={[
                styles.weekdayText,
                {
                  color:
                    index === 0 || index === 6
                      ? theme.textSecondary
                      : theme.text,
                },
              ]}>
              {day}
            </Text>
          ))}
        </View>

        {/* 캘린더 그리드 */}
        <View style={styles.calendarGrid}>
          {days.map((day, index) => {
            const dateKey = day ? getDateKey(day) : '';
            const postCount = postCounts[dateKey];
            const isWeekend = index % 7 === 0 || index % 7 === 6;

            return (
              <View key={index} style={styles.dayCell}>
                {day && (
                  <TouchableOpacity
                    style={styles.dayContent}
                    onPress={() =>
                      navigation.navigate('CalendarDay', {date: dateKey})
                    }>
                    <Text
                      style={[
                        styles.dayText,
                        {color: isWeekend ? theme.textSecondary : theme.text},
                      ]}>
                      {day}
                    </Text>
                    {postCount && (
                      <View
                        style={[
                          styles.badge,
                          {backgroundColor: getBadgeColor(postCount)},
                        ]}>
                        <Text style={styles.badgeText}>
                          {postCount >= 5 ? '5+' : postCount}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>
      </View>

      <Footer />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toggleRow: {
    alignItems: 'center',
    paddingTop: 8,
  },
  toggle: {
    flexDirection: 'row',
    borderRadius: 20,
    padding: 3,
  },
  toggleButton: {
    paddingHorizontal: 20,
    paddingVertical: 7,
    borderRadius: 17,
  },
  toggleButtonActive: {
    backgroundColor: '#1a1a1a',
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  calendarWrapper: {
    flex: 1,
    marginTop: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    fontSize: 24,
    fontWeight: '300',
  },
  globeIcon: {
    fontSize: 22,
  },
  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 30,
    marginBottom: 30,
    gap: 20,
  },
  navArrow: {
    fontSize: 20,
    fontWeight: '300',
    paddingHorizontal: 10,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '500',
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  weekdayText: {
    fontSize: 14,
    fontWeight: '500',
    width: 40,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  dayCell: {
    width: '14.28%',
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayContent: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  dayText: {
    fontSize: 16,
    fontWeight: '400',
    position: 'absolute',
    top: '25%',
  },
  badge: {
    position: 'absolute',
    bottom: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 28,
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
});

export default Calendar;
