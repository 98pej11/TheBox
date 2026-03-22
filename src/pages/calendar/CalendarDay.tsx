import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
  useColorScheme,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import {useRoute, RouteProp} from '@react-navigation/native';
import {Colors} from '@/styles/colors';
import {getCalendarDay, CalendarPost} from '@/apis/getCalendarDay';
import {RootStackParamList} from '@/types/navigationTypes';

const SCREEN_WIDTH = Dimensions.get('window').width;
const IMAGE_SIZE = (SCREEN_WIDTH - 4) / 3;

type CalendarDayRouteProp = RouteProp<RootStackParamList, 'CalendarDay'>;

export default function CalendarDay() {
  const route = useRoute<CalendarDayRouteProp>();
  const {date} = route.params;
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [posts, setPosts] = useState<CalendarPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getCalendarDay(date);
        console.log('📷 [CalendarDay] 날짜:', date);
        console.log('📷 [CalendarDay] 응답:', JSON.stringify(response, null, 2));
        setPosts(response.data.posts);
      } catch (e: any) {
        console.log('❌ [CalendarDay] 날짜별 조회 실패:', e?.response?.status, e?.response?.data || e?.message);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [date]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, {backgroundColor: theme.background}]}>
        <ActivityIndicator size="large" color={theme.text} style={styles.loader} />
      </SafeAreaView>
    );
  }

  if (posts.length === 0) {
    return (
      <SafeAreaView style={[styles.container, {backgroundColor: theme.background}]}>
        <Text style={[styles.emptyText, {color: theme.textSecondary}]}>
          게시물이 없습니다.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, {backgroundColor: theme.background}]}>
      <FlatList
        data={posts}
        keyExtractor={item => String(item.id)}
        numColumns={3}
        renderItem={({item}) => (
          <Image
            source={{uri: item.content_url}}
            style={styles.image}
            resizeMode="cover"
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    flex: 1,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 16,
    marginTop: 100,
  },
  image: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    margin: 0.5,
  },
});
