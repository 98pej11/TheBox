import React, {useState} from 'react';
import {View, TouchableOpacity, StyleSheet, SafeAreaView, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {Colors} from '@/styles/colors';
import Footer from '@/components/Footer';
import MapSegment from './MapSegment';
import Calendar from '@/pages/calendar/Calendar';

type Segment = 'map' | 'calendar';

const RecordHub = () => {
  const [segment, setSegment] = useState<Segment>('map');
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <SafeAreaView
      style={[styles.container, {backgroundColor: theme.background}]}>
      <View style={[styles.segmentBar, {borderBottomColor: theme.border}]}>
        <TouchableOpacity
          style={[
            styles.segmentTab,
            segment === 'map' && [
              styles.activeSegmentTab,
              {borderBottomColor: theme.text},
            ],
          ]}
          onPress={() => setSegment('map')}>
          <AppText
            style={[
              styles.segmentLabel,
              {color: segment === 'map' ? theme.text : '#999'},
            ]}>
            지도
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.segmentTab,
            segment === 'calendar' && [
              styles.activeSegmentTab,
              {borderBottomColor: theme.text},
            ],
          ]}
          onPress={() => setSegment('calendar')}>
          <AppText
            style={[
              styles.segmentLabel,
              {color: segment === 'calendar' ? theme.text : '#999'},
            ]}>
            캘린더
          </AppText>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {segment === 'map' ? <MapSegment /> : <Calendar />}
      </View>

      <Footer />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  segmentBar: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  segmentTab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSegmentTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#606060',
  },
  segmentLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    marginBottom: 80,
  },
});

export default RecordHub;
