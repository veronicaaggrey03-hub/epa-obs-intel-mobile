import { StyleSheet, Text, View } from 'react-native';

export default function InspectionsScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.kicker}>FIELD OPERATIONS</Text>
      <Text style={styles.title}>Inspections</Text>
      <Text style={styles.text}>
        Start, continue and submit environmental inspections.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020617',
    paddingTop: 70,
    paddingHorizontal: 22,
  },
  kicker: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },
  title: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 10,
  },
  text: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },
});