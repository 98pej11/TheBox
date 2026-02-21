import React from 'react';
import {StyleSheet, View, useColorScheme} from 'react-native';
import MapView from 'react-native-maps';
import {Colors} from '@/styles/colors';
import Footer from '@/components/Footer';

const Map = () => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 37.5665,
          longitude: 126.978,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
      />
      <Footer />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
    marginBottom: 80,
  },
});

export default Map;
